/* Plain static server for local testing:  node server.js  ->  http://localhost:4000  (PORT env var overrides the port)
   No backend. Forms send straight to Task Tracker (see config.js). */
const http = require('http'),
  fs = require('fs'),
  path = require('path');
const M = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.json': 'application/json'
};
http
  .createServer((q, r) => {
    let p;
    try {
      p = decodeURIComponent(q.url.split('?')[0]);
    } catch (e) {
      r.writeHead(400);
      return r.end('Bad request');
    }
    if (p === '/') p = '/index.html';
    const f = path.join(__dirname, path.normalize(p));
    let ff = f;
    if (f.startsWith(__dirname) && fs.existsSync(f) && fs.statSync(f).isDirectory()) {
      if (!q.url.split('?')[0].endsWith('/')) {
        r.writeHead(301, { Location: q.url.split('?')[0] + '/' });
        return r.end();
      }
      ff = path.join(f, 'index.html');
    }
    if (!ff.startsWith(__dirname) || !fs.existsSync(ff) || fs.statSync(ff).isDirectory()) {
      const nf = path.join(__dirname, '404.html');
      r.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return r.end(fs.existsSync(nf) ? fs.readFileSync(nf) : 'Not found');
    }
    const x = path.extname(ff),
      h = {
        'Content-Type': M[x] || 'application/octet-stream',
        'Cache-Control': /\.(jpg|png|webp|svg|mp4|webm|ico)$/.test(x)
          ? 'public, max-age=604800'
          : 'no-cache, must-revalidate',
        Vary: 'Accept-Encoding'
      };
    if (/\.(html|css|js|json|svg)$/.test(x) && /\bgzip\b/.test(q.headers['accept-encoding'] || '')) {
      h['Content-Encoding'] = 'gzip';
      r.writeHead(200, h);
      return fs.createReadStream(ff).pipe(require('zlib').createGzip()).pipe(r);
    }
    r.writeHead(200, h);
    fs.createReadStream(ff).pipe(r);
  })
  .listen(process.env.PORT || 4000, () => console.log('Site: http://localhost:' + (process.env.PORT || 4000)));
