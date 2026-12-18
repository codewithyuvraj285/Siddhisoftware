/* Static SEO page builder.  Run from the frontend folder:   node scripts/build-seo.js
   Writes: /<slug>/index.html (10 landing pages), /blog/ and /blog/<slug>/ (6 articles), 404.html, sitemap.xml, robots.txt.
   All links inside the generated pages are RELATIVE, so they work on GitHub Pages (project sub-path) and on the final domain.
   Canonical / Open Graph / schema / sitemap URLs always use SEO.PROD_URL from config/seo.js. */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const FE = path.join(__dirname, '..'),
  SEO = require(path.join(FE, 'config', 'seo.js'));
const PAGES = [...require('../content/pages-a'), ...require('../content/pages-b')],
  ARTS = require('../content/articles');
const PROD = SEO.PROD_URL,
  V = require('../package.json').assetVersion,
  TODAY = new Date().toISOString().slice(0, 10),
  BIZ = SEO.BUSINESS;
const IMG = {
  'software-development': ['siddhi-software-development.webp', 1000, 625],
  'team-meeting': ['software-consultation-meeting.webp', 1000, 625],
  dashboard: ['business-software-dashboard.webp', 1000, 1000],
  transport: ['transport-management-software.webp', 1000, 667],
  'transport-diagram': ['transport-management-system-diagram.webp', 1000, 563],
  school: ['school-management-system.webp', 704, 440],
  hospital: ['hospital-management-software.webp', 1000, 625],
  'custom-process': ['custom-software-development-process.webp', 638, 480],
  website: ['website-development.webp', 1000, 666],
  mobile: ['mobile-app-development.webp', 1000, 625]
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const urlOf = (kind, slug) => (kind === 'art' ? `${PROD}/blog/${slug}/` : `${PROD}/${slug}/`);
const titleOf = {};
PAGES.forEach((p) => (titleOf[p.slug] = [p.crumb, 'page']));
ARTS.forEach((a) => (titleOf[a.slug] = [a.title, 'art']));
function links(html, root) {
  return html.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, (m, t, txt) => {
    let h;
    if (t[0] === '~') h = root + t.slice(1);
    else if (titleOf[t]) h = root + (titleOf[t][1] === 'art' ? 'blog/' : '') + t + '/';
    else throw new Error('Unknown link target: ' + t);
    return `<a href="${esc(h)}">${txt}</a>`;
  });
}
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
const NAV = (
  r
) => `<header class="hd"><div class="w hin"><a class="logo" href="${r}"><img src="${r}assets/logo.png" alt="Siddhi Softwares logo" width="53" height="46"><span class="brand-text">${BIZ.name}</span></a>
<nav class="nav" id="nav" aria-label="Main"><a href="${r}list.html?t=service">Services</a><a href="${r}list.html?t=solution">Solutions</a><a href="${r}list.html?t=industry">Industries</a><a href="${r}list.html?t=casestudy">Case studies</a><a href="${r}blog/">Insights</a><a href="${r}detail.html?t=page&amp;s=about">About</a><a href="${r}contact.html">Contact</a></nav>
<div class="tools"><button class="ibtn" id="th" aria-label="Dark mode" type="button">☾</button><a class="btn sm ghost tdemo" href="${r}schedule.html">Schedule Demo</a><a class="btn sm" href="${r}contact.html?quote=1">Quotation</a><button class="ibtn burger" id="bg" type="button" aria-label="Menu" aria-expanded="false">☰</button></div></div></header>`;
const FOOT = (r) => {
  const a = BIZ.address;
  return `<footer class="sp-ft"><div class="w"><div><h2>${BIZ.name}</h2><p>Software development company in Bilaspur, Chhattisgarh. Custom software, websites, mobile apps and ready products for transport, schools and clinics.</p></div>
<div><h2>Contact</h2><ul><li><a href="tel:${BIZ.phone}">${BIZ.phoneDisplay}</a></li><li><a href="mailto:${BIZ.email}">${BIZ.email}</a></li><li>${esc(a.street)}, ${a.locality} ${a.postal}, ${a.region}</li></ul></div>
<div><h2>Services</h2><ul>${PAGES.map((p) => `<li><a href="${r}${p.slug}/">${esc(p.crumb)}</a></li>`).join('')}</ul></div>
<div><h2>Guides</h2><ul>${ARTS.map((p) => `<li><a href="${r}blog/${p.slug}/">${esc(p.crumb)}</a></li>`).join('')}</ul></div>
<p class="sp-cp">© ${new Date().getFullYear()} ${BIZ.name}. Office in Bilaspur; service areas: ${SEO.AREAS.join(', ')} and across ${SEO.STATE}.</p></div></footer>`;
};
function head({ title, desc, canon, type, img, extra, r, imgAlt }) {
  const im = SEO.abs('assets/img/seo/' + IMG[img][0]);
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#25083f">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${canon}">
<meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${canon}"><meta property="og:image" content="${im}"><meta property="og:image:alt" content="${esc(imgAlt || '')}"><meta property="og:site_name" content="${BIZ.name}"><meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(title)}"><meta name="twitter:description" content="${esc(desc)}"><meta name="twitter:image" content="${im}">
<link rel="icon" href="${r}assets/favicon.png"><script src="${r}config/seo.js?v=${V}"></script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Caladea:wght@700&family=DM+Sans:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;500&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${r}assets/css/style.css?v=${V}"><link rel="stylesheet" href="${r}assets/css/seo-pages.css?v=${V}">
${extra.map(ld).join('\n')}</head>`;
}
const picture = (k, alt, eager) => {
  const [f, w, h] = IMG[k];
  return `<img src="${'ASSET'}${f}" alt="${esc(alt)}" width="${w}" height="${h}" ${eager ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
};
const cta = (r, t) =>
  `<div class="sp-cta"><h2>${t || 'Talk to Siddhi Softwares'}</h2><p>Tell us what you need. We will suggest a ready product, a custom build, or a smaller fix, whichever fits.</p><div class="sp-acts"><a class="btn" href="${r}contact.html?quote=1">Get a quotation</a><a class="btn ghost" style="color:#fff;border-color:#ffd37a" href="${r}schedule.html">Schedule a demo</a></div><p style="margin-top:16px">Call <a href="tel:${BIZ.phone}">${BIZ.phoneDisplay}</a> or email <a href="mailto:${BIZ.email}">${BIZ.email}</a></p></div>`;
const crumbHtml = (r, items) =>
  `<nav class="sp-crumb w" aria-label="Breadcrumb"><ol>${items.map((a, i) => (i < items.length - 1 ? `<li><a href="${a[1]}">${esc(a[0])}</a></li>` : `<li aria-current="page">${esc(a[0])}</li>`)).join('')}</ol></nav>`;
const faqHtml = (f, r) =>
  f && f.length
    ? `<section class="sp-faq" aria-labelledby="faq"><h2 id="faq">Frequently asked questions</h2>${f.map((a) => `<details><summary>${esc(a[0])}</summary><p>${links(a[1], r)}</p></details>`).join('')}</section>`
    : '';
const relHtml = (rel, r) =>
  rel && rel.length
    ? `<section><h2>Related pages</h2><ul class="sp-rel">${rel
        .map((s) => {
          const [t, k] = titleOf[s];
          return `<li><a href="${r}${k === 'art' ? 'blog/' : ''}${s}/">${esc(t)}</a></li>`;
        })
        .join('')}</ul></section>`
    : '';
const write = (rel, html) => {
  const f = path.join(FE, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
};
const outPages = [];
/* ---- landing pages ---- */
PAGES.forEach((p) => {
  const r = '../',
    canon = urlOf('page', p.slug),
    assets = r + 'assets/img/seo/';
  const crumbs = [
      ['Home', r],
      [p.crumb, '#']
    ],
    schemaCrumb = SEO.breadcrumb([
      ['Home', PROD + '/'],
      [p.crumb, canon]
    ]);
  const svc = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': canon + '#service',
    name: p.service,
    serviceType: p.service,
    url: canon,
    description: p.desc,
    provider: { '@id': SEO.orgId() },
    areaServed: SEO.areaServed(),
    image: SEO.abs('assets/img/seo/' + IMG[p.img][0])
  };
  const html =
    head({
      title: p.title,
      desc: p.desc,
      canon,
      type: 'website',
      img: p.img,
      imgAlt: p.imgAlt,
      r,
      extra: [SEO.entity(), svc, schemaCrumb]
    }) +
    `<body data-page="seo">${NAV(r)}<main>${crumbHtml(r, crumbs)}
<section class="sp-hero"><div class="w sp-hin"><div><span class="sp-kick">${esc(p.kw.primary)}</span><h1>${esc(p.h1)}</h1><p class="lead">${links(p.lead, r)}</p><div class="sp-acts"><a class="btn" href="${r}schedule.html">Schedule a demo</a><a class="btn ghost" href="${r}contact.html?quote=1">Get a quotation</a></div></div><div class="sp-img">${picture(p.img, p.imgAlt, true).replace('ASSET', assets)}</div></div></section>
<div class="sp-body"><div class="w sp-art">${p.sections.map((s) => `<section><h2>${esc(s.h2)}</h2>${links(s.html, r)}</section>`).join('')}${faqHtml(p.faqs, r)}${relHtml(p.related, r)}${cta(r)}</div></div></main>${FOOT(r)}<script src="${r}assets/js/seo-pages.js?v=${V}"></script></body></html>`;
  write(p.slug + '/index.html', html);
  outPages.push([canon, TODAY, 0.9]);
});
/* ---- articles ---- */
ARTS.forEach((a) => {
  const r = '../../',
    canon = urlOf('art', a.slug),
    assets = r + 'assets/img/seo/';
  const art = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': canon + '#article',
    headline: a.title,
    description: a.desc,
    image: [SEO.abs('assets/img/seo/' + IMG[a.img][0])],
    datePublished: a.date,
    dateModified: a.date,
    inLanguage: 'en-IN',
    author: { '@type': 'Organization', name: BIZ.name, url: PROD + '/' },
    publisher: {
      '@type': 'Organization',
      '@id': SEO.orgId(),
      name: BIZ.name,
      logo: { '@type': 'ImageObject', url: SEO.abs(BIZ.logo) }
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': canon }
  };
  const html =
    head({
      title: a.seoTitle || a.title + ' | Siddhi Softwares',
      desc: a.desc,
      canon,
      type: 'article',
      img: a.img,
      imgAlt: a.imgAlt,
      r,
      extra: [
        art,
        SEO.breadcrumb([
          ['Home', PROD + '/'],
          ['Blog', PROD + '/blog/'],
          [a.crumb, canon]
        ])
      ]
    }) +
    `<body data-page="seo">${NAV(r)}<main>${crumbHtml(r, [
      ['Home', r],
      ['Blog', r + 'blog/'],
      [a.crumb, '#']
    ])}
<article><section class="sp-hero"><div class="w sp-hin"><div><span class="sp-kick">Insights</span><h1>${esc(a.h1)}</h1><p class="sp-meta">By ${BIZ.name} · <time datetime="${a.date}">${new Date(a.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</time></p><p class="lead">${links(a.lead, r)}</p></div><div class="sp-img">${picture(a.img, a.imgAlt, true).replace('ASSET', assets)}</div></div></section>
<div class="sp-body"><div class="w sp-art">${a.sections.map((s) => `<section><h2>${esc(s.h2)}</h2>${links(s.html, r)}</section>`).join('')}<div class="sp-cta" style="text-align:left"><p style="margin:0;color:#fff">${links(a.cta, r)}</p></div>${relHtml(a.related, r)}</div></div></article></main>${FOOT(r)}<script src="${r}assets/js/seo-pages.js?v=${V}"></script></body></html>`;
  write('blog/' + a.slug + '/index.html', html);
  outPages.push([canon, a.date, 0.7]);
});
/* ---- blog hub ---- */
{
  const r = '../',
    canon = PROD + '/blog/',
    t = 'Blog: Software Guides for Transport, Schools and Clinics | Siddhi',
    d =
      'Practical guides on transport management software, school management software, hospital software and custom software development from Siddhi Softwares, Bilaspur.';
  const html =
    head({
      title: t,
      desc: d,
      canon,
      type: 'website',
      img: 'software-development',
      imgAlt: 'Developer writing code on a laptop',
      r,
      extra: [
        SEO.entity(),
        SEO.breadcrumb([
          ['Home', PROD + '/'],
          ['Blog', canon]
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Siddhi Softwares Blog',
          url: canon,
          isPartOf: { '@id': PROD + '/#website' }
        }
      ]
    }) +
    `<body data-page="seo">${NAV(r)}<main>${crumbHtml(r, [
      ['Home', r],
      ['Blog', '#']
    ])}<section class="sp-hero"><div class="w"><span class="sp-kick">Insights</span><h1>Software guides for transport, schools, clinics and local businesses</h1><p class="lead">Practical, plain-language articles from the Siddhi Softwares team in Bilaspur. More articles are in our full <a href="${r}list.html?t=post">insights library</a>.</p></div></section>
<div class="sp-body"><div class="w sp-art"><ul class="sp-rel" style="grid-template-columns:1fr">${ARTS.map((a) => `<li><a href="${r}blog/${a.slug}/">${esc(a.title)}<br><small style="font-weight:400;color:var(--mut)">${esc(a.desc)}</small></a></li>`).join('')}</ul>${cta(r)}</div></div></main>${FOOT(r)}<script src="${r}assets/js/seo-pages.js?v=${V}"></script></body></html>`;
  write('blog/index.html', html);
  outPages.push([canon, TODAY, 0.6]);
}
/* ---- 404 ---- */
write(
  '404.html',
  `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found | Siddhi Softwares</title><meta name="robots" content="noindex,nofollow"><style>body{margin:0;font:16px/1.6 system-ui,sans-serif;background:#12062b;color:#fff;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px}a{color:#ffd37a;font-weight:700}h1{font-size:2.2rem;margin:.2em 0}.b{display:inline-block;margin:6px;padding:12px 22px;border-radius:99px;background:#f6a200;color:#130a2e;text-decoration:none}</style></head><body><div><p style="font-size:3rem;margin:0">404</p><h1>This page could not be found</h1><p>The link may be old or mistyped. These pages will help:</p><p><a class="b" id="h" href="/">Home</a><a class="b" id="s" href="/">Services</a><a class="b" id="c" href="/">Contact</a></p></div><script>(function(){var g=/\\.github\\.io$/.test(location.hostname),r=g?'/'+location.pathname.split('/')[1]+'/':'/';document.getElementById('h').href=r;document.getElementById('s').href=r+'list.html?t=service';document.getElementById('c').href=r+'contact.html'})()</script></body></html>`
);
/* ---- sitemap (static pages + every published item of the site) ---- */
const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(FE, 'assets', 'data', 'demo-data.js'), 'utf8'), sb);
const items = (sb.window.DEMO && sb.window.DEMO.items) || [];
const spaTypes = ['product', 'service', 'solution', 'industry', 'casestudy', 'post', 'page', 'location', 'job'];
const urls = [[PROD + '/', TODAY, 1.0], ...outPages];
['product', 'service', 'solution', 'industry', 'casestudy', 'post', 'job', 'location'].forEach((t) =>
  urls.push([`${PROD}/list.html?t=${t}`, TODAY, 0.5])
);
urls.push([PROD + '/contact.html', TODAY, 0.8], [PROD + '/schedule.html', TODAY, 0.6]);
items
  .filter(
    (i) =>
      (spaTypes.includes(i.type) && i.published !== false && !i.noindex && i.slug && i.type !== 'location') ||
      (i.type === 'location' && i.published !== false)
  )
  .forEach((i) =>
    urls.push([
      `${PROD}/detail.html?t=${i.type}&s=${i.slug}`,
      (i.date || TODAY).slice(0, 10),
      i.type === 'post' ? 0.4 : 0.6
    ])
  );
const seen = new Set(),
  u = urls.filter((x) => !seen.has(x[0]) && seen.add(x[0]));
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${u.map((x) => `<url><loc>${esc(x[0])}</loc><lastmod>${x[1]}</lastmod></url>`).join('\n')}\n</urlset>\n`
);
write('robots.txt', `# Production robots.txt for ${PROD}\nUser-agent: *\nAllow: /\n\nSitemap: ${PROD}/sitemap.xml\n`);
console.log('landing pages:', PAGES.length, '| articles:', ARTS.length, '| sitemap urls:', u.length);
