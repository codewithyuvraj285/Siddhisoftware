/* Cache-busting helper.   Usage:  node scripts/bump-version.js [number]
   Raises (or sets) the "?v=NNN" suffix used on every local script/stylesheet link, then rebuilds the generated pages.
   The number lives in package.json > assetVersion; run this after changing any file under assets/ or config/. */
const fs = require('fs'),
  path = require('path'),
  cp = require('child_process');
const ROOT = path.join(__dirname, '..'),
  pkgFile = path.join(ROOT, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf8'));
const next = String(process.argv[2] || parseInt(pkg.assetVersion, 10) + 1);
if (!/^\d+$/.test(next)) {
  console.error('Version must be a number');
  process.exit(1);
}

const LOCAL =
  /((?:src|href)=["'](?:\.\.\/)*(?:\.\/)?(?:config\/(?:site|seo)\.js|assets\/(?:css|js|data)\/[\w.-]+\.(?:css|js)))\?v=\d+/g;
const SKIP = new Set(['node_modules', '.git']);
let changed = 0;
(function walk(dir) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) {
      walk(p);
      continue;
    }
    if (!name.endsWith('.html')) continue;
    const s = fs.readFileSync(p, 'utf8'),
      t = s.replace(LOCAL, '$1?v=' + next);
    if (s !== t) {
      fs.writeFileSync(p, t);
      changed++;
    }
  }
})(ROOT);

/* the demo-data loader inside app.js */
const appFile = path.join(ROOT, 'assets/js/app.js'),
  app = fs.readFileSync(appFile, 'utf8');
fs.writeFileSync(appFile, app.replace(/(assets\/data\/demo-data\.js\?v=)\d+/, '$1' + next));

pkg.assetVersion = next;
fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + '\n');
cp.execFileSync('node', [path.join(__dirname, 'build-seo.js')], { stdio: 'inherit' });
console.log('Asset version is now ' + next + ' (' + changed + ' html files rewritten)');
