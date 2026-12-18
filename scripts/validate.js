/* node scripts/validate.js : checks generated pages (JSON-LD, titles, H1, canonical, links, sitemap). */
const fs = require('fs'),
  path = require('path'),
  FE = path.join(__dirname, '..'),
  SEO = require('../config/seo.js');
const files = [];
(function w(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (f === 'node_modules' || f === 'assets' || f === 'scripts' || f === 'content' || f === 'config' || f === 'docs')
      continue;
    if (fs.statSync(p).isDirectory()) w(p);
    else if (f.endsWith('.html') && f !== '404.html') files.push(p);
  }
})(FE);
let bad = 0;
const err = (m) => {
  bad++;
  console.log('ERR', m);
};
const titles = {},
  descs = {};
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'),
    rel = path.relative(FE, f);
  const t = (h.match(/<title>(.*?)<\/title>/) || [])[1],
    d = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1],
    c = (h.match(/<link rel="canonical" href="([^"]*)"/) || [])[1];
  if (!t) err(rel + ' no title');
  if (!d) err(rel + ' no description');
  const isSpa = /data-page="(?!seo)/.test(h) || /<body data-page="(detail|list|contact|schedule)/.test(h);
  if (!isSpa) {
    const h1 = (h.match(/<h1[ >]/g) || []).length;
    if (h1 !== 1) err(rel + ' h1 count ' + h1);
    if (!c || !c.startsWith(SEO.PROD_URL)) err(rel + ' canonical ' + c);
    if (t.length > 70) err(rel + ' title long ' + t.length);
    if (d.length > 165) err(rel + ' desc long ' + d.length);
    (titles[t] = titles[t] || []).push(rel);
    (descs[d] = descs[d] || []).push(rel);
  }
  for (const m of h.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      err(rel + ' bad JSON-LD');
    }
  }
  if (/noindex/.test(h)) err(rel + ' contains noindex');
  if (!isSpa)
    for (const m of h.matchAll(/(?:href|src)="([^"#:]+?)"/g)) {
      let u = m[1].split('?')[0];
      if (/^(https?:|\/\/|mailto|tel)/.test(u)) continue;
      let p = path.resolve(path.dirname(f), u);
      if (u.endsWith('/')) p = path.join(p, 'index.html');
      if (!fs.existsSync(p)) err(rel + ' broken link ' + m[1]);
    }
}
for (const o of [titles, descs]) for (const k in o) if (o[k].length > 1) err('duplicate: ' + o[k].join(', '));
const sm = fs.readFileSync(path.join(FE, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (new Set(locs).size !== locs.length) err('duplicate sitemap urls');
for (const l of locs) {
  if (!l.startsWith(SEO.PROD_URL + '/')) err('sitemap off-domain ' + l);
  const u = l.slice(SEO.PROD_URL.length + 1).split('?')[0];
  if (u && !u.endsWith('.html') && !fs.existsSync(path.join(FE, u, 'index.html'))) err('sitemap missing page ' + l);
}
if (!/Sitemap: https:\/\/siddhisoftwares\.com\/sitemap\.xml/.test(fs.readFileSync(path.join(FE, 'robots.txt'), 'utf8')))
  err('robots sitemap');
console.log(files.length + ' html files, ' + locs.length + ' sitemap urls, ' + bad + ' problems');
process.exit(bad ? 1 : 0);
