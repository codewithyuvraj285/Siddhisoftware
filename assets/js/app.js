/* v53 Website fonts: header / titles / long reading fonts come from Admin > Fonts (settings fontHeader, fontTitle, fontBody, fontTitleW).
   Empty = the old brand font (Caladea). Fonts are Google Fonts, loaded on demand. */
(() => {
  const OK = /^(?:[A-Za-z0-9 ]{2,40}|sans-serif)$/,
    SYS = "system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans Devanagari',sans-serif",
    BRAND = "'Caladea',Cambria,Georgia,'Noto Sans Devanagari',serif",
    SERIF = [
      'Playfair Display',
      'Merriweather',
      'Lora',
      'Source Serif 4',
      'DM Serif Display',
      'Cormorant Garamond',
      'Libre Baskerville',
      'Caladea',
      'PT Serif',
      'Noto Serif',
      'EB Garamond',
      'Crimson Pro',
      'Bitter',
      'Roboto Slab'
    ],
    done = {};
  function load(n) {
    if (done[n] || n === 'sans-serif') return;
    done[n] = 1;
    const q = n.replace(/ /g, '+'),
      tries = ['family=' + q + ':wght@300;400;500;600;700;800', 'family=' + q + ':wght@400;700', 'family=' + q];
    let i = 0;
    const go = () => {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.dataset.skf = n;
      l.href = 'https://fonts.googleapis.com/css2?' + tries[i] + '&display=swap';
      l.onerror = () => {
        l.remove();
        if (++i < tries.length) go();
      };
      document.head.appendChild(l);
    };
    go();
  }
  const stack = (n) =>
    n === 'sans-serif'
      ? SYS
      : n
        ? "'" + n + "','Noto Sans Devanagari'," + (SERIF.includes(n) ? 'serif' : 'sans-serif')
        : BRAND;
  function apply(s) {
    s = s || {};
    const g = (k) => (OK.test(String(s[k] || '').trim()) ? String(s[k]).trim() : ''),
      H = g('fontHeader'),
      T = g('fontTitle'),
      B = g('fontBody'),
      w = parseInt(s.fontTitleW, 10),
      W = w >= 100 && w <= 900 ? Math.round(w / 100) * 100 : 0,
      old = document.getElementById('sk-fonts'),
      R = document.documentElement;
    if (!H && !T && !B) {
      if (old) old.remove();
      R.removeAttribute('data-skf');
      return;
    }
    [H, T, B].forEach((n) => n && load(n));
    const X = 'html[data-skf] body',
      TT =
        ':is(h1,h2,h3,h4,h5,h6,.pr,.stats b,.stair span,.ft2-stk span,.kick,.wkh,.bi,.sh h2,.hl h2,.hm h1,.lp-cbody b,.dmc-t,.dmx-t,.dmx-count)',
      css =
        ':root{--f:' +
        stack(B) +
        '}' +
        X +
        '{font-family:' +
        stack(B) +
        '!important}' +
        X +
        ' *{font-family:inherit!important}' +
        X +
        ' :is(code,pre,kbd,samp){font-family:ui-monospace,Menlo,Consolas,monospace!important}' +
        X +
        ' :is(.ann,.hd,.hd *){font-family:' +
        stack(H) +
        '!important}' +
        X +
        ' .hd .logo .brand-text{font-family:' +
        BRAND +
        '!important;font-weight:700!important;letter-spacing:.02em!important;text-transform:none!important}' +
        X +
        ' ' +
        TT +
        '{font-family:' +
        stack(T) +
        '!important' +
        (W ? ';font-weight:' + W + '!important' : '') +
        '}' +
        'html[data-skf][data-skhs] body :is(.nav>a,.dd>button){font-size:var(--skhs)!important;padding-left:calc(var(--skhs)*.75)!important;padding-right:calc(var(--skhs)*.75)!important;letter-spacing:.005em!important}html[data-skf][data-skhs] body .tools .btn.sm{font-size:var(--skhs)!important;padding-left:calc(var(--skhs)*1.1)!important;padding-right:calc(var(--skhs)*1.1)!important}';
    let st = old;
    if (!st) {
      st = document.createElement('style');
      st.id = 'sk-fonts';
    }
    st.textContent = css;
    document.head.appendChild(st);
    R.setAttribute('data-skf', '1');
    fitSoon();
  }
  /* keep the header on one line with any header font: shrink the menu text a little only when it would overflow */
  let ft = 0;
  function fit() {
    const R = document.documentElement;
    R.removeAttribute('data-skhs');
    R.style.removeProperty('--skhs');
    if (!R.hasAttribute('data-skf')) return;
    const h = document.querySelector('.hin'),
      a = document.querySelector('.hin .nav>a, .hin .dd>button');
    if (!h || !a || innerWidth < 981) return;
    if (h.scrollWidth <= h.clientWidth + 1) return;
    let sz = parseFloat(getComputedStyle(a).fontSize) || 12;
    R.setAttribute('data-skhs', '1');
    while (sz > 8.5) {
      sz -= 0.5;
      R.style.setProperty('--skhs', sz + 'px');
      if (h.scrollWidth <= h.clientWidth + 1) break;
    }
  }
  const fitSoon = () => {
    clearTimeout(ft);
    ft = setTimeout(() => requestAnimationFrame(fit), 60);
  };
  addEventListener('resize', fitSoon);
  addEventListener('load', fitSoon);
  try {
    document.fonts && document.fonts.ready.then(fitSoon);
    document.fonts && document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', fitSoon);
  } catch (e) {}
  window.SKFonts = { apply, fit: fitSoon };
  try {
    const c = JSON.parse(localStorage.getItem('sk_fonts') || 'null');
    if (c) apply(c);
  } catch (e) {}
  window.SKFonts.save = (s) => {
    try {
      localStorage.setItem(
        'sk_fonts',
        JSON.stringify({
          fontHeader: s.fontHeader || '',
          fontTitle: s.fontTitle || '',
          fontBody: s.fontBody || '',
          fontTitleW: s.fontTitleW || ''
        })
      );
    } catch (e) {}
  };
})();

/* Siddhi Softwares website. Plain HTML/CSS/JS, no build step.
   Content comes from assets/js/content.js (frontend-only; there is no website backend). */
(() => {
  /* clean page names: about-us.html, careers.html ... (each sets data-q on <body>) */
  const CLEAN = { 't=page&s=about': 'about-us.html', 't=service': 'services.html', 't=solution': 'solutions.html', 't=industry': 'industries.html', 't=product': 'products.html', 't=casestudy': 'case-studies.html', 't=post': 'insights.html', 't=job': 'careers.html' };
  const OWN = document.body.dataset.q,
    OLD = !OWN && /(list|detail)(\.html)?$/.test(location.pathname) && CLEAN[location.search.slice(1)];
  if (OLD) location.replace(OLD); /* old address -> new one */
  const Q = new URLSearchParams(OWN || location.search),
    PAGE = document.body.dataset.page;
  const esc = (s) =>
    String(s == null ? '' : s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const LBL0 = {
    product: ['Products', 'Our products and ready solutions for every business.'],
    service: ['What we do', 'Services and Solutions for every IT need'],
    solution: ['Ready solutions', 'Ready-made software you can start using quickly and customise to your business.'],
    industry: ['Industries', 'The sectors we build software for.'],
    casestudy: ['Case studies', 'Real products we have built and what they do.'],
    post: ['Insights', 'Guides and ideas on software, apps, security and growth.'],
    job: ['Careers', 'Join a team that builds software for businesses across India.'],
    location: ['Locations', 'Where we work.']
  };
  let LBL = { ...LBL0 };
  let TM = {},
    FM = {},
    CM = {},
    SM = {};
  const mapText = (x) => {
    const o = {};
    for (const l of String(x || '').split('\n')) {
      const p = l.indexOf('|');
      if (p < 1) continue;
      const k = l.slice(0, p).trim();
      if (k) o[k] = l.slice(p + 1).trim();
    }
    return o;
  };
  const pick = (m, k, d) => {
    const v = m[k];
    return v == null || v === '' ? d : v;
  };
  const TV = (k, d) => pick(TM, k, d),
    FV = (k, d) => pick(FM, k, d),
    CV = (k, d) => pick(CM, k, d),
    ST = (k, d) => pick(SM, k, d);
  const sub = (t, v) => String(t == null ? '' : t).replace(/\{(\w+)\}/g, (_, k) => (v && v[k] != null ? v[k] : ''));
  const TX = (k, d, v) => sub(TV(k, d), v || {});
  const navOn = (t) =>
    !String((db.settings || {}).navHide || '')
      .split(',')
      .map((x) => x.trim())
      .includes(t);
  const secOn = (k) =>
    !String((db.settings || {}).hideSections || '')
      .split(',')
      .map((x) => x.trim())
      .includes(k);
  function applyTexts() {
    const x = db.settings || {};
    TM = mapText(x.siteText);
    FM = mapText(x.formText);
    CM = mapText(x.chatText);
    SM = mapText(x.chatKB);
    LBL = { ...LBL0 };
    for (const l of String(x.listText || '').split('\n')) {
      const p = l.indexOf('|');
      if (p < 0) continue;
      const t = l.slice(0, p).trim(),
        r = l
          .slice(p + 1)
          .split('|')
          .map((y) => y.trim());
      if (t && r[0]) LBL[t] = [r[0], r[1] || ''];
    }
  }
  let db = { settings: {}, items: [] };
  const pub = (t) =>
    db.items
      .filter((i) => i.type === t && i.published !== false)
      .sort((a, b) =>
        t === 'post' || t === 'job' ? String(b.date).localeCompare(a.date) : (a.order || 0) - (b.order || 0)
      );
  const url = (i) => CLEAN[`t=${i.type}&s=${i.slug}`] || `detail.html?t=${i.type}&s=${encodeURIComponent(i.slug)}`,
    lst = (t) => CLEAN['t=' + t] || `list.html?t=${t}`;
  const SV = (k, d) => esc((db.settings && db.settings[k]) || d),
    LOGO = () => {
      const l = String((db.settings && db.settings.logo) || 'assets/img/brand/logo.png');
      return esc(l.replace(/^\/assets\//, 'assets/'));
    };
  const lines = (t) =>
    String(t || '')
      .split('\n')
      .map((l) => l.split('|').map((x) => x.trim()))
      .filter((a) => a[0]);
  const cut = (t, n) => {
    t = String(t || '').trim();
    if (t.length <= (n || 110)) return t;
    return t.slice(0, n || 110).replace(/\s+\S*$/, '') + '…';
  };
  const stars = (n) => '★'.repeat(Math.max(1, Math.min(5, +n || 5)));
  const img = (i, c) =>
    i.image
      ? `<img src="${esc(i.image)}" alt="${esc(i.title)}" loading="lazy">`
      : `<div class="${c || ''}" style="aspect-ratio:16/9;background:linear-gradient(135deg,#130a2e,#f6a200)"></div>`;
  const svc = (i) =>
    `<a class="svc" href="${url(i)}"><span class="ic">${esc(i.title[0])}</span><h3>${esc(i.title)}</h3><p>${esc(cut(i.excerpt))}</p><span class="more"><b>${LBL[i.type] ? LBL[i.type][0] : TV('serviceTag', 'Service')}</b> | ${TV('explore', 'Explore')}</span></a>`;
  const card = (i) =>
    `<a class="card" href="${url(i)}">${img(i)}<div class="cb"><small>${esc(i.type === 'post' ? [i.category, i.date].filter(Boolean).join(' | ') : i.client)}</small><h3>${esc(i.title)}</h3><p>${esc(cut(i.excerpt))}</p>${i.metric && i.type === 'casestudy' ? `<span class="res">${esc(i.metric)}</span>` : ''}</div></a>`;
  const job = (i) =>
    `<a class="job" href="${url(i)}"><h3>${esc(i.title)}</h3><p><b>${TV('jobExperience', 'Experience:')}</b> ${esc(i.experience)}</p><p><b>${TV('jobLocation', 'Location:')}</b> ${esc(i.location)}</p><p><b>${TV('jobSkills', 'Skills:')}</b> ${esc(i.skills || i.jobType)}</p><span>${TV('jobApply', 'Apply')} ›</span></a>`;
  const head = (h, t, all) =>
    `<div class="sh"><h2>${h}</h2>${t ? `<a href="${lst(t)}">${all || TV('viewAll', 'View all')} ›</a>` : ''}</div>`;
  const faq = (t) => {
    const f = lines(t).filter((a) => a.length > 1);
    return f.length
      ? `<div class="faq"><h2>${SV('faqTitle', 'Frequently asked questions')}</h2>${f.map((a) => `<details><summary>${esc(a[0])}</summary><p>${esc(a.slice(1).join(' | '))}</p></details>`).join('')}</div>`
      : '';
  };
  const dd = (t) => {
    const a = pub(t);
    if (!a.length) return '';
    const th = a.filter((x) => x.image).slice(0, 4);
    return `<div class="dd"><button type="button" aria-haspopup="true">${LBL[t][0]}<i class="dd-i" aria-hidden="true"></i></button><div class="mn"><div class="mg"><div class="mg-l"><h4>${LBL[t][0]}</h4><p>${esc(LBL[t][1] || '')}</p><a class="mg-all" href="${lst(t)}">${TV('viewAll', 'View all')} ›</a></div><div class="mg-c">${a
      .slice(0, 10)
      .map((i) => `<a href="${url(i)}">${esc(i.title)}</a>`)
      .join(
        ''
      )}</div>${th.length ? `<div class="mg-r">${th.map((i) => `<a href="${url(i)}" tabindex="-1" aria-hidden="true"><img src="${esc(i.image)}" alt="" loading="lazy"></a>`).join('')}</div>` : ''}<div class="mg-f"><span>${TV('mgNo', "Didn't find what you are looking for?")}</span><a href="contact.html?quote=1">${TV('mgInq', 'Inquiry now')}</a><i>|</i><a href="contact.html">${TV('mgCon', 'Contact us')}</a></div></div></div></div>`;
  };
  const IC = {
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    app: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    truck:
      '<path d="M2 6h11v9H2zM13 9h4l3 3v3h-7"/><circle cx="6.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/>',
    billing: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    school: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5"/>',
    iot: '<rect x="8" y="8" width="8" height="8" rx="1.5"/><path d="M10 3v3M14 3v3M10 18v3M14 18v3M3 10h3M3 14h3M18 10h3M18 14h3"/>',
    chat: '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'
  };
  const ico = (i) => {
    const k = IC[String(i.category || '').toLowerCase()];
    return k
      ? `<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${k}</svg>`
      : esc(i.title[0]);
  };
  const prod = (i) =>
    i.image
      ? `<a class="pc hasimg" href="${url(i)}"><span class="pimg"><img src="${esc(i.image)}" alt="${esc(i.title)}" loading="lazy"></span><span class="pb"><h3>${esc(i.title)}</h3><p>${esc(cut(i.excerpt, 95))}</p><span class="more"><b>${TV('productTag', 'Product')}</b> | ${TV('explore', 'Explore')}</span></span></a>`
      : `<a class="pc" href="${url(i)}"><span class="pi">${ico(i)}</span><h3>${esc(i.title)}</h3><p>${esc(cut(i.excerpt, 95))}</p><span class="more"><b>${TV('productTag', 'Product')}</b> | ${TV('explore', 'Explore')}</span></a>`;
  const mq = (arr, rev) => {
    if (!arr.length) return '';
    let a = arr.slice();
    while (a.length < 8) a = a.concat(arr);
    const h = a.join('');
    return `<div class="mq${rev ? ' rev' : ''}"><div class="mt" style="--n:${a.length}">${h}${h}</div></div>`;
  };
  const tchip = (t) =>
    `<span class="ti">${t.image ? `<img src="${esc(t.image)}" alt="" loading="lazy">` : ''}<b>${esc(t.title)}</b></span>`;
  const logoOnly = (c) =>
    `<span class="lgo"><img src="${esc(c.image)}" alt="${esc(c.title)}" title="${esc(c.title)}" loading="lazy"></span>`;
  const WA = `<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" d="M16 4.5A11.5 11.5 0 0 0 6.2 22L4.5 27.5 10.2 26A11.5 11.5 0 1 0 16 4.5z"/><path fill="#fff" d="M12.2 10.2c.4 3.6 3.9 7.3 7.5 7.6l1.7-1.8-2.7-1.3-1.2 1c-1.1-.4-2.300-1.600-2.700-2.700l1-1.200-1.300-2.700z"/></svg>`,
    ML = `<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><rect x="5" y="8" width="22" height="16" rx="3" fill="#fff"/><path d="M5.5 10l10.500 8 10.500-8" fill="none" stroke="#ea4335" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 11v12M27 11v12" stroke="#4285f4" stroke-width="2.600" stroke-linecap="round"/></svg>`;
  GM = `<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><path fill="#34a853" d="M16 2C10.5 2 6 6.5 6 12c0 7.5 10 18 10 18s10-10.5 10-18C26 6.5 21.5 2 16 2z"/><circle cx="16" cy="12" r="6.6" fill="#fff"/><path fill="#4285f4" d="M16 7.2a4.8 4.8 0 1 0 4.6 6.2h-4.6V9.6c.6 0 1.2.2 1.7.5l1.7-1.7A7.4 7.4 0 0 0 16 7.2z"/><path fill="#fbbc05" d="M20.6 13.4H16v3.4a4.8 4.8 0 0 0 4.6-3.4z"/><path fill="#ea4335" d="M16 16.8a4.8 4.8 0 0 1-4.6-3.4h4.6z"/><path fill="#34a853" d="M11.4 13.4A4.8 4.8 0 0 1 16 7.2v6.2z"/></svg>`;
  const fab = (s) => {
    if (s.showFab === false) return '';
    const wa = String(s.whatsapp || s.phone || '').replace(/\D/g, '');
    return `<div class="fab"><a class="wa" href="https://wa.me/${wa}" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp"><img src="${esc(s.waIcon || 'assets/img/brand/icon-whatsapp.png')}" alt=""></a><a class="ml" href="mailto:${esc(s.email)}" aria-label="Email" title="${esc(s.email)}"><img src="${esc(s.mailIcon || 'assets/img/brand/icon-gmail.png')}" alt=""></a></div>`;
  };
  const HX0 = [
    {
      n: 'Transport and logistics',
      m: 'Truck',
      app: 'Truck tracking',
      k: [
        ['Trips today', 48, '', ''],
        ['Trucks live', 126, '', ''],
        ['Bills ready', 6.4, '₹', 'L']
      ],
      b: [40, 62, 48, 80, 58, 92, 70, 100],
      o: ['Every truck on one live map', 'Booking to billing, no paperwork', 'Driver and trip reports on your phone']
    },
    {
      n: 'Schools',
      m: 'School',
      app: 'School management',
      k: [
        ['Students', 1240, '', ''],
        ['Fees collected', 92, '', '%'],
        ['Attendance today', 96, '', '%']
      ],
      b: [70, 74, 72, 88, 84, 90, 86, 96],
      o: ['Admission to result in one app', 'Fee reminders go out by themselves', 'Parents see attendance on mobile']
    },
    {
      n: 'Clinics and hospitals',
      m: 'Clinic',
      app: 'Clinic management',
      k: [
        ['Appointments', 64, '', ''],
        ['Patients seen', 52, '', ''],
        ['Billed today', 38, '₹', 'K']
      ],
      b: [50, 66, 58, 76, 70, 84, 64, 88],
      o: ['Appointments without phone calls', 'Patient history in two taps', 'Bills and reports in one place']
    }
  ];
  let HX = HX0;
  function pickParse(x) {
    const r = lines(x)
      .filter((a) => a[0] && a[1])
      .map((a) => {
        let h = 0;
        for (const c of a[0]) h = (h * 31 + c.charCodeAt(0)) % 97;
        const b = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => Math.min(100, Math.round(28 + i * 8.5 + ((h * (i + 3)) % 17))));
        const k = String(a[3] || '')
          .split(';')
          .map((y) => y.split(':').map((z) => z.trim()))
          .filter((q) => q[0])
          .slice(0, 3)
          .map((q) => [q[0], parseFloat(q[1]) || 0, q[2] || '', q[3] || '']);
        const o = String(a[4] || '')
          .split(';')
          .map((z) => z.trim())
          .filter(Boolean)
          .slice(0, 4);
        return { n: a[0], app: a[1], m: a[2] || a[1], k, b, o };
      });
    return r.length ? r : null;
  }
  function heroNew() {
    const cl = pub('client').filter((c) => c.image && !/secl/i.test((c.title || '') + ' ' + (c.image || ''))),
      tk = (
        cl.length
          ? cl.map((c) => ({ n: c.title, s: c.image }))
          : [
              ['Birla Precision', 'birla-precision'],
              ['Brilliant Public School', 'brilliant-public-school'],
              ['Little Kids World', 'little-kids-world'],
              ['NTPC', 'ntpc'],
              ["St. Xavier's", 'st-xaviers']
            ].map((a) => ({ n: a[0], s: 'assets/img/clients/' + a[1] + '.png' }))
      )
        .map((c) => `<img src="${esc(c.s)}" alt="${esc(c.n)}">`)
        .join(''),
      TK = tk + tk + tk + tk;
    return `<section id="heroRunway" aria-label="Siddhi Softwares"><div class="stage" id="heroStage"><div class="glow" aria-hidden="true"></div><div class="glow g2" aria-hidden="true"></div><canvas id="threads" aria-hidden="true"></canvas><div class="wash" id="wash"></div><div class="layer sig" id="sigLayer"><div class="logoTravel" id="logoTravel"><img class="lt-tri" src="assets/img/brand/logo.png" alt="" width="600" height="515" decoding="async"><img class="lt-word" src="assets/img/brand/siddhi-orange-wordmark.png" alt="Siddhi Softwares" width="1100" height="379" decoding="async"></div><div class="copy" id="heroCopy"><p class="eyebrow"><span class="hi" lang="hi">(सिद्धि)</span></p><h1 class="rot" aria-label="We build web apps, mobile apps, IoT solutions, SaaS platforms, portals and brand identities"><span>We build</span> <b id="rotW" data-w="Web apps|Mobile apps|IoT solutions|SaaS platforms|Portals &amp; websites|Brand identities">Web apps</b></h1><p class="lede"><span lang="hi">सिद्धि</span> means accomplishment. We turn your business idea into working software: custom web apps, mobile apps and ready business solutions, designed, built and supported by one team. Tell us the problem, we will build the solution.</p><a class="btn-ghost" href="contact.html">Start a project</a></div><div class="ticker" id="heroTicker" aria-hidden="true"><div class="tk-track" id="clientTrack">${TK}</div></div><div class="scroll-cue" id="scrollCue"><span>Scroll to explore · Why Siddhi</span><i></i></div></div><div class="layer board" id="boardLayer"><svg class="cross" id="cross" aria-hidden="true"><line id="cN"/><line id="cS"/><line id="cW"/><line id="cE"/></svg><div class="tex tl" aria-hidden="true"><svg viewBox="0 0 150 100" fill="none" stroke="rgba(29,18,64,.55)" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="144" height="88" rx="6" stroke="rgba(109,61,240,.45)"/><path d="M3 22h144" stroke="rgba(109,61,240,.45)"/><circle cx="13" cy="14" r="2.2" fill="#6d3df0" stroke="none"/><circle cx="21" cy="14" r="2.2" fill="rgba(109,61,240,.5)" stroke="none"/><circle cx="29" cy="14" r="2.2" fill="rgba(109,61,240,.3)" stroke="none"/><path d="M46 46l-12 12 12 12M104 46l12 12-12 12" stroke="#6d3df0"/><path d="M80 40l-10 36" stroke-dasharray="3 5"/></svg></div><div class="tex tr" aria-hidden="true"><div class="lab"><i class="gd"></i> Project Feed</div><svg viewBox="0 0 150 56" fill="none" style="margin-top:10px"><path d="M2 36 C16 36 20 15 32 16 C46 17 48 42 62 43 C76 44 80 23 94 25 C108 27 110 40 124 34 C134 30 140 21 147 17" stroke="#6d3df0" stroke-width="1.6" stroke-linecap="round"/><circle cx="147" cy="17" r="3" fill="#6d3df0"/></svg></div><div class="tex bl" aria-hidden="true"><div class="lab"><i class="gd"></i> Live Devices</div><div class="big" data-count="8">0</div><div class="leadrow"><span class="o"></span><span class="bar" style="max-width:62px"></span><span class="k">Gate</span></div><div class="leadrow"><span class="o"></span><span class="bar" style="max-width:50px"></span><span class="k">Pump</span></div><div class="leadrow"><span class="o"></span><span class="bar" style="max-width:68px"></span><span class="k">Plant</span></div><div class="leadrow"><span class="o"></span><span class="bar" style="max-width:42px"></span><span class="k">Truck</span></div></div><div class="tex br" aria-hidden="true"><div class="lab">API Requests / day</div><div class="big" data-count="2412830">0</div><svg viewBox="0 0 150 92" style="margin-top:10px" id="scanArt"></svg></div><div class="qtitle tl"><div class="t">Web<br>Apps</div><div class="m"><em>›</em> Tap to explore</div></div><div class="qtitle tr"><div class="t">Mobile<br>Apps</div><div class="m"><em>›</em> Tap to explore</div></div><div class="qtitle bl"><div class="t">IoT<br>Solutions</div><div class="m"><em>›</em> Tap to explore</div></div><div class="qtitle br"><div class="t">SaaS &amp;<br>APIs</div><div class="m"><em>›</em> Tap to explore</div></div><div class="hub" id="hub" role="progressbar" aria-label="Page loading progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><svg class="hring" viewBox="0 0 100 100" aria-hidden="true"><circle class="ht" cx="50" cy="50" r="48"/><circle class="hp" id="hubRing" cx="50" cy="50" r="48"/></svg><span class="dot"></span><img class="hubmark" src="assets/img/brand/logo.png" alt="" width="600" height="515"></div><a class="qbtn tl" href="detail.html?t=service&s=web-application-development" tabindex="-1" aria-label="Explore Web Applications"></a><a class="qbtn tr" href="detail.html?t=service&s=mobile-application-development" tabindex="-1" aria-label="Explore Mobile Applications"></a><a class="qbtn bl" href="detail.html?t=service&s=iot-application-developments" tabindex="-1" aria-label="Explore IoT Applications"></a><a class="qbtn br" href="detail.html?t=service&s=saas-services" tabindex="-1" aria-label="Explore SaaS Services"></a></div></div></section>`;
  }
  function heroX() {
    const s = db.settings;
    HX = pickParse(s.pickItems) || HX0;
    const cta = esc(s.ctaLink && s.ctaLink !== '/contact' ? s.ctaLink : 'contact.html');
    return `<div class="hx" id="hx"><div class="hl"><h2>${esc(s.pickTitle || 'Choose your business. See what software does for it.')}</h2><ul class="bt" role="tablist" aria-label="Your business">${HX.map((t, n) => `<li><button type="button" role="tab" class="bi${n ? '' : ' on'}" data-k="${n}" aria-selected="${n ? 'false' : 'true'}"><span>${t.n}</span><i></i></button></li>`).join('')}</ul><a class="btn" href="${cta}">${esc(s.ctaText || 'Talk to our team')}</a></div><div class="hr"><div class="scr" id="scr" aria-live="polite"></div></div></div>`;
  }
  function layout(inner, o = {}) {
    const s = db.settings,
      fl = lines(
        s.footLinks ||
          'About us | about-us.html\nCareers | @job\nContact us | contact.html\nSchedule a demo | schedule.html\nCase studies | @casestudy\nLocations | @location\nInsights | @post'
      ),
      ph = esc(s.phone || ''),
      words = String(s.footerWords || '')
        .split('|')
        .map((x) => x.trim())
        .filter(Boolean),
      li = (t) =>
        pub(t)
          .slice(0, 6)
          .map((i) => `<a href="${url(i)}">${esc(i.title)}</a>`)
          .join('');
    const SOCI = {
      facebook:
        '<path d="M13.5 22v-8.2h2.8l.5-3.4h-3.3V8.3c0-1 .3-1.7 1.700-1.700H17V3.600c-.3 0-1.300-.1-2.500-.1-2.500 0-4.200 1.500-4.200 4.300v2.600H7.500v3.400h2.800V22z" fill="currentColor" stroke="none"/>',
      twitter:
        '<path d="M17.800 3h3.100l-6.800 7.800L22 21h-6.200l-4.900-6.400L5.200 21H2.100l7.300-8.300L1.900 3h6.400l4.400 5.900zm-1.100 16.200h1.700L7.400 4.700H5.600z" fill="currentColor" stroke="none"/>',
      linkedin:
        '<path d="M6.900 9H3.700v11h3.200zM5.300 4a1.900 1.900 0 1 0 0 3.800A1.900 1.900 0 0 0 5.300 4zM20.300 20h-3.200v-5.400c0-1.300 0-2.900-1.800-2.900s-2 1.400-2 2.800V20H10V9h3v1.500c.4-.8 1.500-1.700 3.100-1.700 3.300 0 4 2.200 4 5z" fill="currentColor" stroke="none"/>',
      instagram:
        '<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.200" cy="6.800" r="1" fill="currentColor" stroke="none"/>',
      youtube:
        '<rect x="2.500" y="5.500" width="19" height="13" rx="4"/><path d="M10 9.500v5l4.500-2.500z" fill="currentColor" stroke="none"/>'
    };
    const soc = [
      ['facebook', TV('socialFacebook', 'Facebook')],
      ['twitter', TV('socialX', 'X')],
      ['linkedin', TV('socialLinkedIn', 'LinkedIn')],
      ['instagram', TV('socialInstagram', 'Instagram')],
      ['youtube', TV('socialYouTube', 'YouTube')]
    ]
      .filter((x) => s[x[0]])
      .map(
        (x) =>
          `<a class="ft2-s ${x[0]}" href="${esc(s[x[0]])}" target="_blank" rel="noopener" aria-label="${x[1]}" title="${x[1]}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SOCI[x[0]]}</svg><span>${x[1]}</span></a>`
      )
      .join('');
    document.title = o.title || s.defaultTitle || s.brand;
    return `${s.announcement ? `<div class="ann">${esc(s.announcement)}</div>` : ''}<header class="hd"><div class="w hin"><a class="logo" href="index.html"><img src="${LOGO()}" alt="" width="53" height="46"><span class="brand-text">${esc(s.brand)}</span></a>
<nav class="nav" id="nav" aria-label="Main">${navOn('product') ? dd('product') : ''}${navOn('service') ? dd('service') : ''}${navOn('solution') ? dd('solution') : ''}${navOn('industry') ? dd('industry') : ''}<a href="${lst('casestudy')}">${SV('navCase', 'Case studies')}</a><a href="${lst('post')}">${SV('navInsights', 'Insights')}</a><a href="about-us.html">${SV('navAbout', 'About')}</a><a href="${lst('job')}">${SV('navCareers', 'Careers')}</a><a class="mdemo" href="schedule.html">${SV('navDemo', 'Schedule Demo')}</a><a class="mdemo" href="contact.html?quote=1">${SV('navQuote', 'Quotation')}</a></nav>
<div class="tools"><button class="ibtn" id="th" aria-label="${TV('darkMode', 'Dark mode')}">☾</button><a class="btn sm ghost tdemo" href="schedule.html">${SV('navDemo', 'Schedule Demo')}</a><a class="btn sm" href="contact.html?quote=1">${SV('navQuote', 'Quotation')}</a><button class="ibtn burger" id="bg" aria-label="${TV('menu', 'Menu')}">☰</button></div></div></header>
<main>${inner}${PAGE === 'home' ? localSeo() : ''}</main>
<section class="cta" ${secOn('cta') ? '' : 'hidden'}><div class="w"><h2>${SV('ctaTitle', "Have an idea? Let's build it together.")}</h2><p>${SV('ctaSub', 'Tell us what you need. We reply within one working day.')}</p><div class="acts" style="justify-content:center;margin-top:0"><a class="btn" href="contact.html?quote=1">${SV('ctaButton', 'Get a free quote')}</a><a class="btn ghost cdemo" href="schedule.html">${SV('ctaDemo', 'Schedule a demo')}</a></div></div></section>
<footer class="ft2">
<div class="w ft2-grid"><div class="ft2-brand"><a class="ft2-logo" href="index.html"><img src="${LOGO()}" alt="" width="53" height="46"><b>${esc(s.brand)}</b></a><p>${esc(s.tagline || s.aboutText || '')}</p><div class="ft2-soc">${soc}</div></div>
<div class="ft2-col"><h4>${esc(s.footHead || "Let's get started")}</h4><ul>${fl.map((a) => `<li><a href="${a[1] && a[1][0] === '@' ? lst(a[1].slice(1)) : esc(a[1] || '#')}">${esc(a[0])}</a></li>`).join('')}</ul></div>
<div class="ft2-col"><h4>${LBL.service[0]}</h4><ul>${pub('service')
      .slice(0, 6)
      .map((i) => `<li><a href="${url(i)}">${esc(i.title)}</a></li>`)
      .join('')}</ul></div>
<div class="ft2-col"><h4>${LBL.product[0]}</h4><ul>${pub('product')
      .slice(0, 6)
      .map((i) => `<li><a href="${url(i)}">${esc(i.title)}</a></li>`)
      .join('')}</ul></div>
<div class="ft2-contact"><h4>${TV('visitTitle', 'Visit or call')}</h4>
<a class="ft2-c" href="tel:+${ph}"><span class="ft2-ci"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg></span><span><small>${TX('callUs', 'Call us')}</small><b>+${ph.replace(/^91/, '91 ')}</b></span></a>
<a class="ft2-c" href="mailto:${esc(s.email)}"><span class="ft2-ci"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.500 7.500l8.500 6 8.500-6"/></svg></span><span><small>${TX('emailUs', 'Email us')}</small><b>${esc(s.email)}</b></span></a>
<a class="ft2-c" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(String(s.lat || '') + ',' + String(s.lng || ''))}" target="_blank" rel="noopener"><span class="ft2-ci"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg></span><span><small>${TX('visitUs', 'Visit us')}</small><b>${esc(s.address)}, ${esc(s.city)} ${esc(s.postal)}</b></span></a>
${s.hours ? `<div class="ft2-c"><span class="ft2-ci"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><span><small>Working hours</small><b>${esc(s.hours)}</b></span></div>` : ''}</div></div>
${s.showVerify && secOn('verify') ? `<div class="ver"><b>${TX('verifyTitle', 'Verify Employee Certificate')}</b><br><small>${TX('verifyDesc', 'Check if a certificate or relieving letter issued by {brand} is authentic', { brand: esc(s.brand) })}</small><br><form id="vf"><input placeholder="${TV('verifyPlaceholder', 'Enter Certificate ID')}" aria-label="${TV('verifyPlaceholder', 'Enter Certificate ID')}" required><button class="btn sm">${TV('verifyButton', 'Verify')}</button></form><p class="msg" id="vm"></p></div>` : ''}
<div class="w">${seoFoot()}</div>
<div class="w ft2-bottom"><p class="cp">© ${new Date().getFullYear()} ${esc(s.brand)}. ${esc(s.footerText)}</p><a class="ft2-top" href="#" onclick="scrollTo({top:0,behavior:'smooth'});return false" aria-label="Back to top">↑</a></div>
<div class="ft2-stkwrap" aria-hidden="true"><div class="w"><div class="ft2-stk" style="--n:${words.length}">${words.map((w, i) => `<span style="--i:${i}"><b>${esc(w)}</b></span>`).join('')}</div></div></div></footer>
${fab(s)}`;
  }
  /* ===== v36 LANDING PAGES (products: Transport, Power, Education, Hotel Booking) ===== */
  const IL = {
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    doc: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M9.5 12h5M9.5 15.5h5"/>',
    chart: '<path d="M5 20v-6M11 20V8M17 20v-9M3 20h18"/><path d="M4 9l5-4 4 3 6-5"/>',
    bolt: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1"/>',
    bell: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l2 2H4z"/><path d="M10 21h4"/>',
    users:
      '<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.500 2.700-5.500 6-5.500s6 2 6 5.500"/><circle cx="17" cy="9" r="2.400"/><path d="M17 14.500c2.400 0 4 1.600 4 4.500"/>',
    book: '<path d="M4 5c3-1.500 6-1.500 8 .5 2-2 5-2 8-.5v14c-3-1.500-6-1.500-8 .5-2-2-5-2-8-.5z"/><path d="M12 5.500v14"/>',
    cash: '<rect x="3" y="6" width="18" height="12" rx="2.500"/><circle cx="12" cy="12" r="2.600"/><path d="M6.500 9.500h.01M17.500 14.500h.01"/>',
    bed: '<path d="M3 18V7M3 14h18v4M21 14v-2.500A2.500 2.500 0 0 0 18.500 9H11v5"/><circle cx="7" cy="11" r="1.800"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="M11 11l9-9M16 6l3 3M14 8l2 2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.500l3 3 5-6"/>',
    rupee: '<path d="M7 5h10M7 9h10M7 5c5 0 7 2 7 4s-2 4-7 4l7 7"/>',
    pin: '<path d="M12 21s7-6.200 7-11.500A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/>',
    star: '<path d="M12 3l2.800 5.800 6.200.9-4.500 4.400 1 6.200-5.500-3-5.500 3 1-6.200L3 9.700l6.200-.9z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const lic = (k, n) => {
    k = String(k || '')
      .toLowerCase()
      .trim();
    const p = IL[k] || IC[k] || IL.star;
    return `<svg viewBox="0 0 24 24" width="${n || 26}" height="${n || 26}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  };
  const lpArrow = () =>
    `<svg class="lp-ar" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IL.arrow}</svg>`;
  const lpPlay = (n) =>
    `<svg viewBox="0 0 24 24" width="${n || 20}" height="${n || 20}" aria-hidden="true"><path d="M8 5.500v13l11-6.500z" fill="currentColor"/></svg>`;
  const safeSrc = (u) => {
    u = String(u || '').trim();
    return /^(https?:\/\/|\/\/|\/uploads\/|uploads\/|assets\/)/i.test(u) ? u : '';
  };
  const lpHash = (s) => {
    let h = 0;
    for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 9973;
    return h;
  };
  /* product / industry card (home, product list and the landing page) */
  /* Industries section: every word starts with a capital, rest small (ENERGY AND POWER -> Energy And Power; MLM etc. kept) */
  function tcase(t) {
    t = String(t == null ? '' : t);
    const up = t === t.toUpperCase() && /[A-Z]/.test(t),
      ACR = ['MLM', 'IT', 'API', 'AI', 'CRM', 'ERP', 'SMS'];
    return t.replace(/[^\s\-\/]+/g, (w) =>
      up && !ACR.includes(w) ? w.charAt(0) + w.slice(1).toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1)
    );
  }
  function dcard(i, n) {
    return `<a class="dmc lr" style="--i:${n % 4}" href="${url(i)}"><span class="dmc-ic">${lic(iconFor(i), 22)}</span><b class="dmc-t">${esc(i.title)}</b><span class="dmc-x">${esc(i.excerpt || '')}</span><span class="dmc-go">${TV('explore', 'Explore')} ${lpArrow()}</span><i class="dmc-bar" aria-hidden="true"></i></a>`;
  }
  function lcard(i, cur) {
    const n = cur && cur.id === i.id;
    return `<a class="lp-card lr${n ? ' on' : ''}" href="${url(i)}"><span class="lp-cimg">${i.image || FALLIMG[i.type] ? `<img src="${esc(i.image || FALLIMG[i.type])}" alt="${esc(i.type === 'industry' ? tcase(i.title) : i.title)}" loading="lazy">` : `<i class="lp-cph"></i>`}</span><span class="lp-cbody"><span class="lp-cic">${lic(iconFor(i), 24)}</span>${i.type === 'casestudy' && i.client ? `<small class="lp-cl">${esc(i.client)}</small>` : ''}${i.type === 'post' && (i.category || i.date) ? `<small class="lp-cl">${esc(i.category || '')}</small>` : ''}<b>${esc(i.type === 'industry' ? tcase(i.title) : i.title)}</b>${i.type === 'casestudy' && i.metric ? `<span class="lp-cm">${esc(i.metric)}</span>` : ''}<em>${n ? TV('lpHere', 'You are here') : TV('explore', 'Explore')} ${lpArrow()}</em></span></a>`;
  }
  /* ===== v50: ONE landing design for every page type (product, service, solution, industry, case study, blog, job, page) ===== */
  const TYPEK = {
    product: ['Product', 'Industry Solutions'],
    service: ['Service', 'Our Services'],
    solution: ['Solution', 'Ready Solution'],
    industry: ['Industry', 'Industries We Serve'],
    post: ['Guide', 'Insights'],
    casestudy: ['Case Study', 'Case Study'],
    job: ['Role', 'Careers'],
    page: ['Page', 'Siddhi Softwares'],
    location: ['Location', 'Locations']
  };
  const FALLIMG = {
    job: 'assets/img/photos/team-api.jpg',
    page: 'assets/img/photos/team-eng.jpg',
    location: 'assets/img/photos/team-eng.jpg',
    service: 'assets/img/photos/team-eng.jpg',
    solution: 'assets/img/photos/team-eng.jpg',
    industry: 'assets/img/photos/team-eng.jpg',
    post: 'assets/img/photos/team-eng.jpg',
    product: 'assets/img/photos/team-eng.jpg',
    casestudy: 'assets/img/photos/team-eng.jpg'
  };
  const ICN = ['users', 'doc', 'bolt', 'chart', 'link', 'cal', 'gauge', 'check'];
  const DEFS = [
    ['Discuss', 'We understand your goal, users and budget.'],
    ['Plan', 'You approve scope, screens and timeline in writing.'],
    ['Build & Test', 'Working demos every week, tested on real devices.'],
    ['Launch & Support', 'Go-live, training and ongoing care.']
  ];
  const iconFor = (i) => {
    const k = String(i.category || '').toLowerCase();
    if (IL[k] || IC[k]) return k;
    const t = (i.slug + ' ' + i.title).toLowerCase();
    return /transport|truck|tms|logistic/.test(t)
      ? 'truck'
      : /school|educat|exam|student/.test(t)
        ? 'school'
        : /clinic|hospital|health/.test(t)
          ? 'shield'
          : /power|plant|energy|solar|iot/.test(t)
            ? 'bolt'
            : /chat|sms/.test(t)
              ? 'chat'
              : /mobile|apk|\bapp\b/.test(t)
                ? 'app'
                : /web|website|portal|store|commerce/.test(t)
                  ? 'web'
                  : /\bapi\b|cloud|host|saas/.test(t)
                    ? 'link'
                    : /brand|market|seo/.test(t)
                      ? 'chart'
                      : /mlm|retail|billing|gst/.test(t)
                        ? 'cash'
                        : /consult|offshore|startup|team|agile/.test(t)
                          ? 'users'
                          : 'code';
  };
  const emT = (t) => {
    const w = String(t).trim().split(/\s+/),
      l = w.pop();
    return w.length ? `${esc(w.join(' '))} <em>${esc(l)}</em>` : `<em>${esc(l)}</em>`;
  };
  const shortT = (s, n) => {
    s = String(s || '').replace(/[.:]+$/, '');
    return s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '');
  };
  /* short labels on the header photo; a long feature line must never be cut in the middle of a phrase */
  const CHIP_TX = {
    'itrans-transport-management': ['Lorry receipts', 'Full and part load'],
    'school-management-application': ['18+ modules', 'Online admission'],
    'mlm-software': ['Custom plan design', 'Network tree view'],
    'online-exam-portal': ['Question bank', 'Student registration'],
    'transport-and-logistics': ['Full and part load', 'Lorry receipts'],
    'direct-selling-and-mlm': ['Custom plan design', 'Network view'],
    'energy-and-power': ['Live dashboards', 'Limit alerts'],
    'healthcare-and-clinics': ['Online booking', 'Patient records']
  };
  const chipT = (f) =>
    shortT(String(f).split(/[.,:;(]/)[0], 30).replace(/(\s+(and|or|to|of|the|a|an|so|from|with|for|in|on|when))+$/i, '');
  function enhancePost(root) {
    const tx = (n) => (n.textContent || '').trim();
    const first = root.firstElementChild;
    if (first && first.tagName === 'P') first.classList.add('pb-lead');
    root.querySelectorAll('ol').forEach((o) => o.classList.add('pb-ol'));
    root.querySelectorAll('ul').forEach((u) => u.classList.add('pb-ul'));
    root.querySelectorAll('p').forEach((p) => {
      if (/^Read next/i.test(tx(p))) p.classList.add('pb-next');
    });
    /* runs of 3+ simple sections (heading + one short paragraph) become numbered cards, like the How we work block */
    {
      const kids = [...root.children],
        isCta = (h) => /^(Need help|Where Siddhi|Why Siddhi|How to get started)/i.test(tx(h));
      let i = 0;
      while (i < kids.length) {
        const run = [];
        let j = i;
        while (
          j < kids.length &&
          kids[j].tagName === 'H2' &&
          !isCta(kids[j]) &&
          kids[j + 1] &&
          kids[j + 1].tagName === 'P' &&
          tx(kids[j + 1]).length <= 320 &&
          (!kids[j + 2] || kids[j + 2].tagName === 'H2')
        ) {
          run.push([kids[j], kids[j + 1]]);
          j += 2;
        }
        if (run.length >= 3) {
          const ol = document.createElement('ol');
          ol.className = 'pb-ol pb-steps';
          run.forEach(([h, p]) => {
            const li = document.createElement('li'),
              b = document.createElement('b');
            b.textContent = tx(h).replace(/[.:]+$/, '') + '. ';
            li.append(b);
            while (p.firstChild) li.append(p.firstChild);
            ol.append(li);
          });
          run[0][0].before(ol);
          run.forEach(([h, p]) => {
            h.remove();
            p.remove();
          });
          i = kids.indexOf(run[run.length - 1][1]) + 1;
        } else i++;
      }
    }
    const hs = [...root.querySelectorAll(':scope > h2')];
    hs.forEach((h) => {
      if (!/^(Need help|Where Siddhi|Why Siddhi|How to get started)/i.test(tx(h))) return;
      const box = document.createElement('div');
      box.className = 'pb-cta';
      h.before(box);
      let n = h;
      while (n && !(n !== h && n.tagName === 'H2')) {
        const nx = n.nextElementSibling;
        box.append(n);
        n = nx;
      }
    });
    return root.innerHTML;
  }
  function derive(i) {
    const t = i.type,
      o = { steps: [], feats: [], chips: [], menu: [] };
    const root = new DOMParser().parseFromString('<div>' + (i.body || '') + '</div>', 'text/html').body.firstChild,
      tx = (n) => ((n && n.textContent) || '').replace(/\s+/g, ' ').trim(),
      kill = (n) => {
        if (!n) return;
        const p = n.previousElementSibling;
        if (p && /^H[1-4]$/.test(p.tagName)) p.remove();
        n.remove();
      };
    if (t === 'service') {
      const g = root.querySelector('.sv-grid');
      if (g)
        o.steps = [...g.children].slice(0, 4).map((c) => [tx(c.querySelector('b') || c), tx(c.querySelector('p'))]);
      o.chips = [...root.querySelectorAll('.sv-chips span')].slice(0, 2).map(tx);
      kill(g);
      const c = root.querySelector('.sv-chips');
      if (c) c.remove();
      o.menu = o.steps.map((s) => shortT(s[0], 18));
    } else if (t === 'industry' || t === 'solution') {
      const ol = root.querySelector('ol'),
        ul = root.querySelector('ul');
      if (ol)
        o.steps = [...ol.children].slice(0, 4).map((li) => {
          const st = li.querySelector('strong'),
            h = st ? tx(st).replace(/[.:]+$/, '') : shortT(tx(li), 24);
          return [h, tx(li).replace(tx(st), '').trim()];
        });
      if (ul) o.feats = [...ul.children].slice(0, 8).map(tx);
      kill(ol);
      kill(ul);
      o.chips = CHIP_TX[i.slug] || o.feats.slice(0, 2).map(chipT);
      o.menu = o.feats.slice(0, 5).map((f) => f.split(/\s+/).slice(0, 3).join(' '));
    } else if (t === 'post') {
      const hs = [...root.querySelectorAll('h2')];
      if (hs.length >= 3)
        o.steps = hs.slice(0, 4).map((h) => {
          let p = h.nextElementSibling;
          while (p && p.tagName !== 'P') p = p.nextElementSibling;
          return [tx(h).replace(/^\d+[.)]\s*/, ''), cut(p ? tx(p) : '', 95)];
        });
    }
    o.body = t === 'post' ? enhancePost(root) : root.innerHTML;
    return o;
  }
  function landing(i) {
    const t = i.type,
      isP = t === 'product',
      isC = t === 'casestudy',
      rich = ['service', 'solution', 'industry'].includes(t),
      isPost = t === 'post',
      vid =
        ((isP || isC) && i.steps) ||
        (['industry', 'solution', 'service'].includes(t) && /(?:youtu\.be\/|youtube\.com\/)/.test(i.video || '')),
      TK = TYPEK[t] || TYPEK.page,
      D = (isP || isC) && i.steps ? null : derive(i),
      h1 = i.title.length > 46 ? esc(i.title) : emT(i.title),
      first = String(i.title).trim().split(/\s+/)[0].toUpperCase(),
      S = db.settings,
      hero = i.image || FALLIMG[t] || '',
      chips = D
        ? (isPost
            ? [
                [i.category, 'book'],
                [i.date, 'cal']
              ]
            : t === 'job'
              ? [
                  [i.location, 'pin'],
                  [i.jobType, 'users']
                ]
              : D.chips.map((c, k) => [c, k ? 'bolt' : 'check'])
          )
            .filter((c) => c[0])
            .slice(0, 2)
        : lines(i.chips).slice(0, 2),
      steps = D
        ? D.steps.length >= 2
          ? D.steps.map((s, k) => [s[0], s[1], ICN[k]])
          : rich
            ? DEFS.map((s, k) => [s[0], s[1], ICN[k]])
            : []
        : lines(i.steps).slice(0, 4),
      kp = D
        ? [
            ['Projects', 100, '', '+', 'check'],
            ['Experience', 10, '', '+ yrs', 'cal'],
            ['Rating', parseFloat(S.rating) || 4.7, '', '★', 'star']
          ]
        : lines(i.kpis).slice(0, 3),
      menu = D
        ? ['Overview', ...D.menu].slice(0, 6)
        : String(i.menu || 'Dashboard,Reports')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean)
            .slice(0, 7),
      h = lpHash(i.slug),
      ys = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) =>
        Math.max(26, Math.min(205, Math.round(195 - k * 14 - ((h * (k + 3)) % 30) + (k % 2 ? 14 : 0))))
      ),
      line = ys.map((y, k) => `${k ? 'L' : 'M'}${Math.round((k * 300) / 9)},${y}`).join(' '),
      pool = isC ? pub('casestudy') : isP ? pub('product') : rich ? pub(t) : [],
      key = t + '/' + i.slug,
      okx = (x) => x.published !== false && x.id !== i.id,
      fw = i.related ? db.items.filter((x) => okx(x) && x.type + '/' + x.slug === i.related) : [],
      bk = db.items.filter((x) => okx(x) && x.related === key),
      rel = [...fw, ...bk.filter((x) => !fw.includes(x))],
      more = isPost
        ? [
            ...rel.filter((x) => x.type === 'post'),
            ...pub('post').filter((x) => okx(x) && x.category && x.category === i.category && !rel.includes(x)),
            ...pub('post').filter((x) => okx(x) && !rel.includes(x))
          ]
            .filter((x, k, a) => a.indexOf(x) === k)
            .slice(0, 4)
        : [],
      kick = isP ? `${esc(first)} ${TV('lpProduct', 'PRODUCT')}` : `${esc(first)} ${esc(TK[0]).toUpperCase()}`,
      hAct = vid
        ? `<a class="btn lp-b1" href="#lp-product">${isC ? TV('lpSeeSol', 'See the solution') : `${TV('lpExplore', 'Explore')} ${esc(first.charAt(0) + first.slice(1).toLowerCase())} ${TV('lpSolution', 'Solution')}`} ${lpArrow()}</a><button type="button" class="lp-watch" data-play><span class="lp-pb">${lpPlay(16)}</span><span>${TV('lpWatch', 'Watch Video')}</span></button>`
        : t === 'job'
          ? `<a class="btn lp-b1" href="#apply">${TV('applyRole', 'Apply for this role')} ${lpArrow()}</a>`
          : `<a class="btn lp-b1" href="contact.html?quote=1">${TV('quoteButton', 'Get a free quote')} ${lpArrow()}</a><a class="lp-watch" href="schedule.html"><span class="lp-pb">${lpArrow()}</span><span>${SV('navDemo', 'Schedule Demo')}</span></a>`,
      stH = isPost
        ? [TV('lpPostK', 'In this guide'), `${esc(TV('lpPost1', 'Key'))} <em>${esc(TV('lpPost2', 'Takeaways'))}</em>`]
        : t === 'service'
          ? [
              TV('lpSvcK', 'What we deliver'),
              `${esc(TV('lpSvc1', 'Everything'))} <em>${esc(TV('lpSvc2', 'You Get'))}</em>`
            ]
          : isC
            ? [
                TV('lpHowKC', 'How We Built It'),
                `${esc(TV('lpHowC1', 'Our'))} <em>${esc(TV('lpHowC2', '4-Step'))}</em> ${esc(TV('lpHowC3', 'Process'))}`
              ]
            : [
                TV('lpHowK', 'How It Works'),
                `${esc(TV('lpHow1', 'Simple'))} <em>${esc(TV('lpHow2', '4-Step'))}</em> ${esc(TV('lpHow3', 'Workflow'))}`
              ],
      hasLap = isP || isC || rich,
      ART = D ? D.body : derive(i).body,
      facts =
        t === 'job'
          ? [
              [TV('factLocation', 'Location'), i.location],
              [TV('factType', 'Type'), i.jobType],
              [TV('factExperience', 'Experience'), i.experience],
              [TV('factSkills', 'Skills'), i.skills]
            ].filter((x) => x[1])
          : [];
    const cardsH = isC
        ? [TV('lpMoreK', 'More work'), `${esc(TV('lpMore1', 'More'))} <em>${esc(TV('lpMore2', 'Case Studies'))}</em>`]
        : isP
          ? [
              TV('lpIndK', 'Industries'),
              `${esc(TV('lpInd1', 'Our Industry'))} <em>${esc(TV('lpInd2', 'Solutions'))}</em>`
            ]
          : isPost
            ? [TV('lpPostMore', 'Keep reading'), `${esc(TV('lpPM1', 'More'))} <em>${esc(TV('lpPM2', 'Insights'))}</em>`]
            : [
                LBL[t] ? LBL[t][0] : 'More',
                emT(
                  'More ' +
                    ({
                      service: 'Services',
                      solution: 'Solutions',
                      industry: 'Industries',
                      job: 'Roles',
                      location: 'Locations'
                    }[t] || 'Pages')
                )
              ],
      cardsAll = isC ? lst('casestudy') : isP ? lst('product') : lst(t),
      cardsList = isPost ? more : pool.length ? pool : isP || isC ? [i] : [];
    return layout(
      `<div class="lp lp-t-${t}" data-video="${esc(safeSrc(i.video))}" data-poster="${esc(i.image || '')}" data-title="${esc(i.title)}">
<section class="lp-hero${hero ? '' : ' lp-noimg'}"><div class="lp-bg" aria-hidden="true"><i></i><i></i><i></i></div><div class="w lp-hin">
<div class="lp-copy"><span class="lp-badge">${esc(i.badge || (isC ? TV('lpCaseBadge', 'Case Study') : isP ? TV('lpBadge', 'Industry Solutions') : TK[1]))}</span><h1 class="lp-h1${i.title.length > 46 ? ' long' : ''}">${h1}</h1><p class="lp-sub">${esc(cut(i.excerpt, isPost ? 200 : 160))}</p><div class="lp-acts">${hAct}</div></div>
<div class="lp-vis">${hero ? `<img class="lp-photo" src="${esc(hero)}" alt="${esc(i.title)}" fetchpriority="high">` : ''}${chips.map((c, k) => `<span class="lp-chip c${k + 1}"><span class="lp-ci">${lic(c[1] || 'chart', 18)}</span>${esc(c[0])}</span>`).join('')}</div></div></section>

${
  steps.length
    ? `<section class="lp-sec"><div class="w"><div class="lp-hd lr"><span class="lp-k">${stH[0]}</span><h2>${stH[1]}</h2></div>
<div class="lp-steps">${steps.map((s, k) => `${k ? `<span class="lp-arw lr" style="--i:${k * 2 - 1}" aria-hidden="true">${lpArrow()}</span>` : ''}<div class="lp-step lr" style="--i:${k * 2}"><span class="lp-sic">${lic(s[2], 30)}</span><h3>${k + 1}. ${esc(s[0])}</h3><p>${esc(s[1] || '')}</p></div>`).join('')}</div></div></section>`
    : ''
}
${
  isC && (i.challenge || i.solution || i.result)
    ? `<section class="lp-sec lp-trio-sec"><div class="w"><div class="lp-trio">${[
        ['Challenge', i.challenge, 'bolt'],
        ['Solution', i.solution, 'check'],
        ['Result', i.result, 'chart']
      ]
        .filter((x) => x[1])
        .map(
          (x, k) =>
            `<div class="lp-tc lr" style="--i:${k}"><span class="lp-sic">${lic(x[2], 26)}</span><h3>${TV('lpT' + x[0], x[0])}</h3><p>${esc(x[1])}</p></div>`
        )
        .join('')}</div></div></section>`
    : ''
}
${D && D.feats.length ? `<section class="lp-sec lp-featsec"><div class="w"><div class="lp-hd lr"><span class="lp-k">${TV('lpFeatK', 'Where we help')}</span><h2>${emT(TV('lpFeatH', 'What You Get'))}</h2></div><div class="lp-feats">${D.feats.map((f, k) => `<div class="lp-feat lr" style="--i:${k % 4}"><span class="lp-fi">${lic('check', 18)}</span><p>${esc(f)}</p></div>`).join('')}</div></div></section>` : ''}
${
  hasLap
    ? `<section class="lp-sec lp-prodsec" id="lp-product"><div class="w lp-pin"><div class="lp-pc lr"><span class="lp-k l">${isC ? TV('lpTheSol', 'THE SOLUTION') : kick}</span><h2>${esc(i.pname || i.title)}</h2><p class="lp-sub">${esc(cut(i.ptext || i.excerpt, 150))}</p>${(vid && !isC) || isP ? `<a class="btn lp-b1" href="schedule.html">${TV('lpDemo', 'Schedule a Demo')} ${lpArrow()}</a>` : `<a class="btn lp-b1" href="contact.html?quote=1">${TV('quoteButton', 'Get a free quote')} ${lpArrow()}</a>`}</div>
<div class="lp-lap lr" style="--i:2"><div class="lp-screen"><aside><b>${esc(i.app || words2(i.title))}</b><ul>${menu.map((m, k) => `<li${k ? '' : ' class="on"'}>${esc(m)}</li>`).join('')}</ul></aside>
<div class="lp-dash"><h4>${esc(menu[0] || 'Dashboard')}</h4><div class="lp-kp">${kp.map((k) => `<div><span class="lp-ki">${lic(k[4], 16)}</span><b data-to="${parseFloat(k[1]) || 0}" data-pre="${esc(k[2] || '')}" data-suf="${esc(k[3] || '')}">0</b><small>${esc(k[0])}</small></div>`).join('')}</div>
<div class="lp-gr"><div class="lp-ch"><small>${TV('lpOverview', 'Overview')}</small><svg viewBox="0 0 300 230" aria-hidden="true"><path class="lp-grid" d="M0 57H300M0 115H300M0 172H300"/><path class="lp-area" d="${line} L300,230 L0,230Z"/><path class="lp-ln" pathLength="1" d="${line}"/></svg></div>
<div class="lp-mp"><svg viewBox="0 0 120 110" aria-hidden="true"><path class="lp-rd" d="M8 100C30 70 20 40 55 45S95 20 112 12"/><circle class="lp-dot" cx="22" cy="86" r="4"/><circle class="lp-dot d2" cx="108" cy="14" r="4"/></svg></div></div></div>
${
  vid
    ? `${(() => {
        const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/.exec(i.video || '');
        return m
          ? `<button type="button" class="lp-sthumb" data-play tabindex="-1" aria-hidden="true"><img src="assets/img/thumbs/${m[1]}.jpg" alt="" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg'}else this.parentNode.remove()"></button>`
          : '';
      })()}<button type="button" class="lp-play" data-play aria-label="${TV('lpWatch', 'Watch Video')}"><span>${lpPlay(26)}</span></button>`
    : ''
}</div><div class="lp-base"></div></div></div></section>`
    : ''
}
${
  ART || facts.length
    ? `<section class="lp-sec lp-artsec"><div class="w lp-art"><article class="body lp-body lr">${facts.length ? `<dl class="facts">${facts.map((x) => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>` : ''}${ART}${t === 'job' ? `<h2 id="apply" style="margin-top:36px">${TV('applyRole', 'Apply for this role')}</h2>${formHtml({ job: i.title })}` : ''}</article>
<aside class="lp-aside"><div class="lp-ac lr"><span class="lp-sic">${lic('chat', 26)}</span><h3>${TV('talkTitle', 'Talk to our team')}</h3><p>${TV('talkText', 'Free consultation. We reply within one working day.')}</p><a class="btn" href="contact.html?quote=1">${TV('quoteButton', 'Get a free quote')}</a><a class="btn ghost" href="schedule.html">${SV('navDemo', 'Schedule Demo')}</a></div>${rel.length ? `<div class="lp-ac lp-rl lr" style="--i:1"><h3>${isPost ? TV('relatedProduct', 'Related product and pages') : TV('relatedPost', 'Read the full guide')}</h3>${rel.map((x) => `<a href="${url(x)}">${esc(x.title)} ${lpArrow()}</a>`).join('')}</div>` : ''}</aside></div></section>`
    : ''
}
${cardsList.length ? `<section class="lp-sec lp-indsec"><div class="w"><div class="lp-hd lr"><span class="lp-k">${cardsH[0]}</span><h2>${cardsH[1]}</h2></div><div class="lp-cards">${cardsList.map((x) => lcard(x, i)).join('')}</div><p class="lp-all lr"><a class="btn ghost" href="${cardsAll}">${TV('viewAll', 'View all')} ${lpArrow()}</a></p></div></section>` : ''}
<section class="lp-sec"><div class="w"><div class="lp-act lr"><i class="lp-d1"></i><i class="lp-d2"></i><i class="lp-d3"></i>${
        vid
          ? (() => {
              const m = /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/.exec(i.video || '');
              return m
                ? `<button type="button" class="lp-thumb" data-play aria-label="${TV('lpWatch', 'Watch Video')}"><img src="assets/img/thumbs/${m[1]}.jpg" alt="${esc(i.title)}" loading="lazy" onerror="if(!this.dataset.f){this.dataset.f=1;this.src='https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg'}else this.remove()"></button>`
                : `<button type="button" class="lp-bigplay" data-play aria-label="${TV('lpWatch', 'Watch Video')}">${lpPlay(30)}</button>`;
            })()
          : `<a class="lp-bigplay" href="contact.html?quote=1" aria-label="${TV('quoteButton', 'Get a free quote')}">${lpArrow()}</a>`
      }<div class="lp-at"><h2>${vid ? TV('lpAction', 'See It in Action') : TV('lpReady', 'Ready to start?')}</h2><p>${vid ? TV('lpActionSub', 'Watch how our solution works for your industry') : TV('lpReadySub', 'Tell us what you need. We reply within one working day.')}</p></div>${vid ? `<button type="button" class="lp-wd" data-play>${TV('lpDemoBtn', 'Watch Demo')} ${lpArrow()}</button>` : `<a class="lp-wd" href="contact.html?quote=1">${TV('quoteButton', 'Get a free quote')} ${lpArrow()}</a>`}</div></div></section></div>
${(() => {
  const f = faq(i.faq);
  return f ? `<section class="sec soft"><div class="w">${f}</div></section>` : '';
})()}`,
      { title: (i.seoTitle || i.title) + ' | ' + db.settings.brand }
    );
  }
  const words2 = (t) => String(t).trim().split(/\s+/).slice(0, 2).join(' ');
  /* Video plays inside the page: a poster with a play button; click swaps in the player (no redirect to YouTube). */
  const ytSrc = (id, auto) =>
    `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3${auto ? '&autoplay=1' : ''}`;
  function ytBox(id, title) {
    /* On a real website (http/https) the YouTube player is shown directly in the page, like any embedded video. */
    if (location.protocol !== 'file:')
      return `<div class="lp-vbox lp-vlive" data-yt="${id}" data-t="${esc(title)}"><iframe src="${ytSrc(id, 0)}" title="${esc(title)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
    return `<div class="lp-vbox" data-yt="${id}" data-t="${esc(title)}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${esc(title)}" loading="lazy" onerror="this.style.display='none'"><button type="button" class="lp-vplay" aria-label="${TV('lpWatch', 'Watch Video')}"><span>${lpPlay(34)}</span></button></div>`;
  }
  const ytIframe = (id, t) =>
    `<iframe src="${ytSrc(id, 1)}" title="${esc(t)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  /* Local file assets/videos/<id>.mp4 plays anywhere (double-click, GitHub, any domain). Without it, the YouTube player is used. */
  function ytFallback(box) {
    const id = box.dataset.yt,
      t = box.dataset.t;
    if (location.protocol === 'file:') {
      box.innerHTML = `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" onerror="this.style.display='none'"><p class="lp-vnote">Video file missing: add assets/videos/${id}.mp4</p>`;
      return;
    }
    box.innerHTML = ytIframe(id, t);
  }
  function ytPlay(box) {
    const id = box.dataset.yt,
      v = document.createElement('video');
    v.controls = true;
    v.autoplay = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.setAttribute('playsinline', '');
    v.src = 'assets/videos/' + id + '.mp4';
    v.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:2;background:#000';
    v.addEventListener('error', () => ytFallback(box), { once: true });
    box.innerHTML = '';
    box.append(v);
  }
  function wireYt() {
    document.querySelectorAll('.lp-vbox').forEach((b) =>
      b.addEventListener('click', () => {
        if (b.querySelector('iframe,video')) return;
        ytPlay(b);
      })
    );
  }
  function lpVideoHtml(src, poster, title) {
    const yt = /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{11})/.exec(src || '');
    if (yt)
      return location.protocol === 'file:'
        ? `<video data-yt="${yt[1]}" data-t="${esc(title)}" src="assets/videos/${yt[1]}.mp4" controls autoplay playsinline></video>`
        : ytIframe(yt[1], title);
    if (src)
      return `<video src="${esc(src)}" ${poster ? `poster="${esc(poster)}"` : ''} controls autoplay playsinline></video>`;
    return `<div class="lp-soon">${poster ? `<img src="${esc(poster)}" alt="">` : ''}<div><span class="lp-pb big">${lpPlay(30)}</span><h3>${TV('lpSoon', 'Video coming soon')}</h3><p>${TV('lpSoonSub', 'We are preparing a short walkthrough. Meanwhile, see it live with our team.')}</p><a class="btn" href="schedule.html">${TV('lpDemo', 'Schedule a Demo')}</a></div></div>`;
  }
  function wireLanding() {
    const red = matchMedia('(prefers-reduced-motion:reduce)').matches,
      fmt = (n) => (n % 1 ? n.toFixed(1) : n.toLocaleString('en-IN'));
    const run = (el) =>
      el.querySelectorAll('[data-to]').forEach((e) => {
        const to = +e.dataset.to,
          pre = e.dataset.pre || '',
          suf = e.dataset.suf || '';
        if (red) {
          e.textContent = pre + fmt(to) + suf;
          return;
        }
        const t0 = performance.now(),
          d = 1400,
          f = (now) => {
            const q = Math.min(1, (now - t0) / d),
              v = to * (1 - Math.pow(1 - q, 3));
            e.textContent = pre + fmt(to % 1 ? Math.round(v * 10) / 10 : Math.round(v)) + suf;
            if (q < 1) requestAnimationFrame(f);
          };
        requestAnimationFrame(f);
      });
    const lr = [...document.querySelectorAll('.lr')];
    if (lr.length) {
      if ('IntersectionObserver' in window && !red) {
        const io = new IntersectionObserver(
          (es) =>
            es.forEach((x) => {
              if (x.isIntersecting) {
                x.target.classList.add('in');
                if (x.target.classList.contains('lp-lap')) run(x.target);
                io.unobserve(x.target);
              }
            }),
          { threshold: 0, rootMargin: '0px 0px -30px 0px' }
        );
        lr.forEach((e, k) => {
          if (!e.style.getPropertyValue('--i')) e.style.setProperty('--i', k % 4);
          io.observe(e);
        });
      } else
        lr.forEach((e) => {
          e.classList.add('in');
          if (e.classList.contains('lp-lap')) run(e);
        });
    }
    wireYt();
    const root = document.querySelector('.lp');
    if (!root) return;
    let modal = null,
      last = null;
    const close = () => {
      if (!modal) return;
      modal.remove();
      modal = null;
      document.body.style.overflow = '';
      if (last)
        try {
          last.focus();
        } catch (e) {}
    };
    const open = (b) => {
      last = b;
      close();
      last = b;
      modal = document.createElement('div');
      modal.className = 'lp-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', root.dataset.title || 'Video');
      modal.innerHTML = `<div class="lp-mbox"><button type="button" class="lp-x" aria-label="Close">\u00d7</button><div class="lp-mv">${lpVideoHtml(root.dataset.video, root.dataset.poster, root.dataset.title)}</div></div>`;
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.lp-x')) close();
      });
      document.body.append(modal);
      document.body.style.overflow = 'hidden';
      {
        const lv = modal.querySelector('video[data-yt]');
        if (lv)
          lv.addEventListener(
            'error',
            () => {
              lv.parentNode.innerHTML =
                '<div class="lp-soon"><div><h3>Video file missing</h3><p>Add assets/videos/' +
                lv.dataset.yt +
                '.mp4, or open the site from its https address.</p></div></div>';
            },
            { once: true }
          );
      }
      const x = modal.querySelector('.lp-x');
      if (x) x.focus();
    };
    document.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => open(b)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
    });
  }
  /* ===== end v36 ===== */

  const lhd = (k, h, sub) =>
    `<div class="lp-hd lr"><span class="lp-k">${esc(k)}</span><h2>${emT(h)}</h2>${sub ? `<p class="lp-lead">${esc(sub)}</p>` : ''}</div>`;
  const HOME_HIDE_IND = {
    includes: (x) => {
      const h = db.settings && db.settings.homeIndHide;
      return String(h == null ? 'energy-and-power,transport-and-logistics,direct-selling-and-mlm' : h)
        .split(',')
        .map((z) => z.trim())
        .filter(Boolean)
        .includes(x);
    }
  };
  const lall = (t) =>
    `<p class="lp-all lr"><a class="btn ghost" href="${lst(t)}">${TV('viewAll', 'View all')} ${lpArrow()}</a></p>`;
  const phero = (b, h, sub, im, ch) =>
    `<section class="lp-hero lp-ph${im ? '' : ' lp-noimg'}"><div class="lp-bg" aria-hidden="true"><i></i><i></i><i></i></div><div class="w lp-hin"><div class="lp-copy"><nav class="bc"><a href="index.html">${TV('home', 'Home')}</a> / ${esc(b)}</nav><h1 class="lp-h1">${emT(h)}</h1><p class="lp-sub">${esc(sub || '')}</p></div><div class="lp-vis">${im ? `<img class="lp-photo" src="${esc(im)}" alt="" fetchpriority="high">` : ''}${(ch || []).map((c, k) => `<span class="lp-chip c${k + 1}"><span class="lp-ci">${lic(c[1] || 'chart', 18)}</span>${esc(c[0])}</span>`).join('')}</div></div></section>`;
  const GMAP =
    '<svg class="gmap" viewBox="0 0 24 32" width="30" height="40" aria-hidden="true"><defs><clipPath id="gmp"><path d="M12 0C5.4 0 0 5.300 0 11.900c0 8.700 12 20.100 12 20.100s12-11.400 12-20.100C24 5.300 18.600 0 12 0z"/></clipPath></defs><g clip-path="url(#gmp)"><rect width="24" height="32" fill="#EA4335"/><path d="M0 0h8.500L0 13z" fill="#4285F4"/><path d="M0 11l12 21H0z" fill="#34A853" opacity="0"/><path d="M0 8.500l7.500 8.500L12 32C7 26 0 18 0 11.900z" fill="#4285F4"/><path d="M24 8l-7 9-5 15C17 26 24 18 24 11.900z" fill="#FBBC04"/><path d="M7.500 17L12 32l5-15z" fill="#34A853"/></g><circle cx="12" cy="11.500" r="4.200" fill="#fff"/></svg>';
  function home() {
    const s = db.settings,
      st = lines(s.stats),
      pr = lines(s.process),
      pl = pub('plan'),
      cl = pub('client'),
      ts = pub('testimonial'),
      rt = lines(s.ratings),
      cs = pub('casestudy').slice(0, 3);
    const lg = cl.map((c) => `<div class="lg"><img src="${esc(c.image)}" alt="${esc(c.title)}"></div>`).join('');
    return layout(`${heroNew()}
<section class="pick"><div class="w">${heroX()}</div></section>
${
  pub('product').length
    ? `<section class="sec" id="products" ${secOn('products') ? '' : 'hidden'}><div class="w">${lhd(TV('homeProductsK', 'Products'), s.productsTitle || 'Our products', s.productsSub)}<div class="lp-cards">${pub(
        'product'
      )
        .slice(0, 12)
        .map((x) => lcard(x))
        .join('')}</div>${lall('product')}</div></section>`
    : ''
}
<section class="sec soft dm2" ${secOn('services') ? '' : 'hidden'}><div class="w">${lhd(TV('homeSvcK', 'Services'), SV('headService', 'What we do'), SV('subService', 'Web, mobile, IoT and cloud software built around the way your business works.'))}<div class="dm-grid">${pub(
      'service'
    )
      .slice(0, 8)
      .map((x, n) => dcard(x, n))
      .join('')}</div>${lall('service')}</div></section>
<section class="sec dk" ${secOn('solutions') && s.showSolutions !== false ? '' : 'hidden'}><div class="w">${lhd(TV('homeSolK', 'Solutions'), SV('headSolution', 'Ready solutions'))}<div class="lp-cards">${pub(
      'solution'
    )
      .map((x) => lcard(x))
      .join('')}</div>${lall('solution')}</div></section>
${pub('tech').length ? `<section class="sec" id="tech" ${secOn('tech') ? '' : 'hidden'}><div class="w"><h2 style="text-align:center">${esc(s.techTitle || 'Technologies we work with')}</h2></div><div class="mqw">${mq(pub('tech').map(tchip))}</div></section>` : ''}
${pl.length ? `<section class="sec" id="plans" ${secOn('plans') ? '' : 'hidden'}><div class="w"><h2 style="text-align:center">${esc(s.planTitle)}</h2><div class="plans">${pl.map((p) => `<div class="plan${p.featured ? ' rec' : ''}">${p.featured ? `<span class="badge">${TV('recommended', 'RECOMMENDED')}</span>` : ''}<h3>${esc(p.title)}</h3><p class="sv">${esc(p.excerpt)}</p><div class="pr">₹ ${esc(p.price)}<small>${esc(p.period)}</small>${p.oldPrice ? `<s>₹${esc(p.oldPrice)}</s>` : ''}</div><a class="btn ghost sm" href="contact.html?quote=1&plan=${encodeURIComponent(p.title)}">${TV('getPlan', 'Get this plan')}</a></div>`).join('')}</div></div></section>` : ''}
<section class="sec soft" ${secOn('ratings') ? '' : 'hidden'}><div class="w trust"><div><h2>${esc(s.trustTitle)}</h2><div class="rate">${rt.map((a) => `<div>${/google/i.test(a[0]) ? GMAP : ''}<b>${esc(a[0])}</b><i>${stars(s.rating || 5)}</i> ${esc(a[1] || '')}</div>`).join('')}</div></div><div class="mqw lite">${mq(cl.map(logoOnly))}</div></div></section>
<section class="sec" ${secOn('industries') ? '' : 'hidden'}><div class="w">${lhd(TV('homeIndK', 'Industries'), tcase(SV('headIndustry', 'Industries we serve')))}<div class="lp-cards">${pub(
      'industry'
    )
      .filter((x) => !HOME_HIDE_IND.includes(x.slug))
      .slice(0, 5)
      .map((x) => lcard(x))
      .join('')}</div>${lall('industry')}</div></section>
<section class="sec" ${secOn('process') ? '' : 'hidden'}><div class="w"><h2>${SV('processTitle', 'How we work')}</h2><ol class="steps">${pr.map((a) => `<li><h3>${esc(a[0])}</h3><p class="lead">${esc(a[1] || '')}</p></li>`).join('')}</ol></div></section>
${ts.length ? `<section class="sec soft" ${secOn('stories') ? '' : 'hidden'}><div class="w"><h2>${esc(s.storiesTitle)}</h2><div class="g g3">${ts.map((t) => `<div class="story"><i>${stars(t.metric)}</i><q>${esc(t.title)}</q><small>${esc(t.client)}</small></div>`).join('')}</div></div></section>` : ''}
<section class="sec" ${secOn('about') ? '' : 'hidden'}><div class="w two"><div><h2>${esc(s.aboutTitle)}</h2></div><div><p class="lead">${esc(s.aboutText)}</p><a class="btn ghost" href="about-us.html">${TV('aboutButton', 'About us')}</a></div></div></section>
<section class="sec soft" ${secOn('cases') ? '' : 'hidden'}><div class="w">${lhd(TV('homeCaseK', 'Case studies'), SV('headCase', 'Case studies'))}<div class="lp-cards">${cs.map((x) => lcard(x)).join('')}</div>${lall('casestudy')}</div></section>
<section class="sec soft" ${secOn('faq') ? '' : 'hidden'}><div class="w">${faq(s.faq)}</div></section>`);
  }
  function listPage() {
    const t = LBL[Q.get('t')] ? Q.get('t') : 'service',
      it = pub(t),
      L = LBL[t],
      g =
        t === 'job'
          ? `<div class="jobs">${it.map(job).join('')}</div>`
          : `<div class="lp-cards lp-list" id="lg">${it.map((x) => lcard(x)).join('')}</div>${it.length > 12 ? `<p class="lp-all"><button type="button" class="btn ghost" id="lmore">${TV('showMore', 'Show more')}</button></p>` : ''}`,
      im = (it.find((x) => x.image) || {}).image || FALLIMG.post;
    return layout(
      `<div class="lp lp-list-pg">${phero(L[0], L[0], L[1], im, [[it.length + ' ' + (t === 'service' ? 'Services' : L[0]), 'star']])}<section class="lp-sec"><div class="w">${it.length ? g : `<p class="lead">${TV('emptyText', 'Nothing here yet. Please check back soon.')}</p>`}</div></section></div>`,
      { title: L[0] + ' | ' + db.settings.brand }
    );
  }
  function formHtml(o) {
    const all = [...pub('service'), ...pub('solution')];
    return `<form id="lf" class="form"><label>${FV('name', 'Name')}<input name="name" required maxlength="80" autocomplete="name"></label><label>${FV('phone', 'Phone')}<input name="phone" type="tel" required maxlength="20" autocomplete="tel"></label><label>${FV('email', 'Email')}<input name="email" type="email" maxlength="120" autocomplete="email"></label>${o.job ? `<input type="hidden" name="service" value="Job: ${esc(o.job)}">` : `<label>${FV('need', 'What do you need?')}<select name="service"><option value="">${FV('choose', 'Choose a service')}</option>${all.map((i) => `<option${i.title === o.plan ? ' selected' : ''}>${esc(i.title)}</option>`).join('')}${o.plan ? `<option selected>Plan: ${esc(o.plan)}</option>` : ''}</select></label>`}${o.quote ? `<label>${FV('budget', 'Budget')}<select name="budget"><option value="">${FV('budget0', 'Not sure yet')}</option><option>${FV('budget1', 'Under 50,000 INR')}</option><option>${FV('budget2', '50,000 to 2,00,000 INR')}</option><option>${FV('budget3', '2,00,000 to 10,00,000 INR')}</option><option>${FV('budget4', 'Above 10,00,000 INR')}</option></select></label>` : ''}<label>${o.job ? FV('resume', 'Link to your resume and a few lines about you') : FV('message', 'Message')}<textarea name="message" rows="4" maxlength="1000"></textarea></label><input name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn">${o.job ? FV('apply', 'Apply now') : o.quote ? FV('quote', 'Request quote') : FV('send', 'Send message')}</button><p class="msg" id="lm" role="status"></p></form>`;
  }
  function contact() {
    const s = db.settings,
      q = Q.get('quote');
    return layout(
      `${phero(
        TX('contactCrumb', 'Contact'),
        q ? TX('contactQuoteTitle', 'Get a free quote') : TX('contactTitle', 'Contact us'),
        TX('contactIntro', 'Tell us what you want to build. We reply within one working day.'),
        SV('contactImage', 'assets/img/photos/team-api.jpg'),
        [
          [SV('hours', 'Mon-Sat'), 'cal'],
          [TX('whatsappChip', 'WhatsApp'), 'chat']
        ]
      )}<section class="sec"><div class="w two"><div>${formHtml({ quote: q, plan: Q.get('plan') })}</div><div class="sc"><h3>${TV('visitTitle', 'Visit or call')}</h3><p>${esc(s.address)}, ${esc(s.city)} ${esc(s.postal)}</p><p><a href="tel:+${esc(s.phone)}">+${esc(s.phone)}</a><a href="mailto:${esc(s.email)}">${esc(s.email)}</a><a href="https://wa.me/${esc(String(s.whatsapp || s.phone).replace(/\D/g, ''))}" target="_blank" rel="noopener">${TV('whatsappLabel', 'Chat on WhatsApp')}</a></p><p>${esc(s.hours)}</p></div></div></section>`,
      { title: (q ? TX('contactQuoteTitle', 'Get a free quote') : TX('contactTitle', 'Contact us')) + ' | ' + s.brand }
    );
  }
  function schedule() {
    return layout(
      `${phero(
        TX('schedCrumb', 'Schedule'),
        TX('schedTitle', 'Schedule a Demo'),
        TX('schedIntro', 'Pick a time that suits you. We show the software live and answer your questions.'),
        SV('scheduleImage', 'assets/img/photos/ill-dash.jpg'),
        [
          [TX('schedChip1', '30 min call'), 'cal'],
          [TX('schedChip2', 'Free'), 'check']
        ]
      )}<section class="sec sdm"><div class="w"><div id="sch" class="sch"><p class="mu" style="padding:40px">Loading...</p></div></div></section>`,
      { title: TX('schedTitle', 'Schedule a Demo') + ' | ' + db.settings.brand }
    );
  }
  function detail() {
    const t = Q.get('t'),
      i = db.items.find((x) => x.type === t && x.slug === Q.get('s') && x.published !== false);
    if (!i)
      return layout(
        `<section class="ph"><div class="w"><h1>${TV('notFoundTitle', 'Page not found')}</h1><p class="lead">${TV('notFoundText', 'This page does not exist.')}</p><a class="btn" href="index.html">${TV('goHome', 'Go home')}</a></div></section>`,
        { title: 'Not found' }
      );
    return landing(i);
  }
  function wire() {
    const $ = (s) => document.querySelector(s);
    try {
      if (localStorage.th === 'dark') document.documentElement.dataset.theme = 'dark';
    } catch (e) {}
    document.body.dataset.theme = document.documentElement.dataset.theme || '';
    $('#th').onclick = () => {
      const d = document.documentElement.dataset.theme === 'dark' ? '' : 'dark';
      document.documentElement.dataset.theme = d;
      document.body.dataset.theme = d;
      try {
        localStorage.th = d || 'light';
      } catch (e) {}
    };
    $('#bg').onclick = () => $('#nav').classList.toggle('on');
    {
      const dds = [...document.querySelectorAll('.dd')],
        hov = matchMedia('(hover:hover)'),
        shut = (x) =>
          dds.forEach((d) => {
            if (d !== x) {
              d.classList.remove('on');
              d.firstChild.setAttribute('aria-expanded', 'false');
            }
          });
      dds.forEach((d) => {
        const b = d.firstChild;
        b.setAttribute('aria-expanded', 'false');
        b.onclick = (e) => {
          e.stopPropagation();
          const o = d.classList.contains('on');
          shut();
          d.classList.toggle('on', !o);
          b.setAttribute('aria-expanded', String(!o));
        };
        d.onmouseenter = () => {
          if (hov.matches) shut(d);
        };
        d.onmouseleave = () => {
          if (hov.matches) {
            d.classList.remove('on');
            b.setAttribute('aria-expanded', 'false');
          }
        };
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.dd')) shut();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') shut();
      });
    }
    {
      const rw = $('.hv-rot b');
      if (rw && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        const ws = rw.dataset.w.split('|'),
          dec = document.createElement('textarea');
        let n = 0;
        setInterval(() => {
          n = (n + 1) % ws.length;
          rw.classList.add('out');
          setTimeout(() => {
            dec.innerHTML = ws[n];
            rw.textContent = dec.value;
            rw.classList.remove('out');
          }, 260);
        }, 2300);
      }
    }
    const hx = $('#hx');
    if (hx) {
      const tabs = [...hx.querySelectorAll('.bi')],
        scr = $('#scr'),
        red = matchMedia('(prefers-reduced-motion:reduce)').matches,
        fmt = (n) => (n % 1 ? n.toFixed(1) : n.toLocaleString('en-IN'));
      let cur = 0,
        tm,
        hold = false;
      const link = (t) => {
        const p = pub('product').find((x) => x.title.includes(t.m));
        return p ? url(p) : lst('product');
      };
      const count = () =>
        scr.querySelectorAll('[data-to]').forEach((e) => {
          const to = +e.dataset.to,
            pre = e.dataset.pre || '',
            suf = e.dataset.suf || '';
          if (red) {
            e.textContent = pre + fmt(to) + suf;
            return;
          }
          const t0 = performance.now(),
            d = 900,
            f = (now) => {
              const q = Math.min(1, (now - t0) / d),
                v = to * (1 - Math.pow(1 - q, 3));
              e.textContent = pre + fmt(to % 1 ? Math.round(v * 10) / 10 : Math.round(v)) + suf;
              if (q < 1) requestAnimationFrame(f);
            };
          requestAnimationFrame(f);
        });
      const show = (n) => {
        cur = (n + HX.length) % HX.length;
        const t = HX[cur];
        tabs.forEach((b, k) => {
          b.classList.toggle('on', k === cur);
          b.setAttribute('aria-selected', String(k === cur));
        });
        scr.innerHTML = `<div class="sb"><i></i><i></i><i></i><b>${esc(t.app)}</b><em><span class="lv"></span>${TV('sampleLabel', 'Sample dashboard')}</em></div><div class="sbd"><div class="kp2">${t.k.map((k) => `<div><small>${esc(k[0])}</small><b data-to="${k[1]}" data-pre="${k[2]}" data-suf="${k[3]}">0</b><u></u></div>`).join('')}</div><div class="bars">${t.b.map((h, k) => `<i style="height:${h}%;--k:${k}"></i>`).join('')}</div><ul class="out">${t.o.map((x, k) => `<li style="--k:${k}">${esc(x)}</li>`).join('')}</ul></div><div class="sbf"><span>${esc(t.n)}</span><a href="${link(t)}">${TV('viewPrefix', 'See')} ${esc(t.app.toLowerCase())} ›</a></div>`;
        count();
        arm();
      };
      const arm = () => {
        clearTimeout(tm);
        if (red) return;
        tm = setTimeout(() => (hold ? arm() : show(cur + 1)), 5000);
      };
      tabs.forEach((b, k) => {
        b.onclick = () => show(k);
        b.onmouseenter = () => {
          if (matchMedia('(hover:hover)').matches) show(k);
        };
      });
      hx.onmouseenter = () => {
        hold = true;
        hx.classList.add('hold');
      };
      hx.onmouseleave = () => {
        hold = false;
        hx.classList.remove('hold');
      };
      hx.addEventListener('focusin', () => {
        hold = true;
        hx.classList.add('hold');
      });
      hx.addEventListener('focusout', () => {
        hold = false;
        hx.classList.remove('hold');
      });
      show(0);
    }
    const rv = [
      ...document.querySelectorAll('.sec .sh,.sec h2,.stats,.g,.plans,.steps,.chips,.jobs,.story,.two,.faq,.mqw')
    ];
    rv.forEach((e) => e.classList.add('rv'));
    document
      .querySelectorAll('.g,.plans,.steps,.chips,.jobs')
      .forEach((g) => [...g.children].forEach((c, k) => c.style.setProperty('--i', Math.min(k, 10))));
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (es) =>
          es.forEach((x) => {
            if (x.isIntersecting) {
              x.target.classList.add('in');
              io.unobserve(x.target);
            }
          }),
        { threshold: 0, rootMargin: '0px 0px -30px 0px' }
      );
      rv.forEach((e) => io.observe(e));
    } else rv.forEach((e) => e.classList.add('in'));
    window.addEventListener('scroll', () => document.querySelector('.hd').classList.toggle('stk', scrollY > 20), {
      passive: true
    });
    {
      const lm = $('#lmore');
      if (lm)
        lm.onclick = () => {
          const g = $('#lg');
          g.classList.add('all');
          lm.parentNode.remove();
        };
    }
    {
      const bar = document.createElement('div');
      bar.className = 'sprog';
      document.body.append(bar);
      const up = () => {
        const h = document.documentElement.scrollHeight - innerHeight;
        bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0) + ')';
      };
      addEventListener('scroll', up, { passive: true });
      up();
    }
    if (
      matchMedia('(hover:hover) and (pointer:fine)').matches &&
      !matchMedia('(prefers-reduced-motion:reduce)').matches
    )
      document.querySelectorAll('.lp-card,.lp-step').forEach((c) => {
        c.addEventListener('pointermove', (e) => {
          const r = c.getBoundingClientRect(),
            x = (e.clientX - r.left) / r.width - 0.5,
            y = (e.clientY - r.top) / r.height - 0.5;
          c.style.setProperty('--tx', (x * 7).toFixed(2) + 'deg');
          c.style.setProperty('--ty', (-y * 7).toFixed(2) + 'deg');
        });
        c.addEventListener('pointerleave', () => {
          c.style.setProperty('--tx', '0deg');
          c.style.setProperty('--ty', '0deg');
        });
      });
    const vf = $('#vf');
    if (vf)
      vf.onsubmit = (e) => {
        e.preventDefault();
        $('#vm').textContent = TX(
          'verifySoon',
          'Certificate verification will be available soon. Please contact us to confirm.'
        );
      };
    const f = $('#lf');
    if (f)
      f.onsubmit = async (e) => {
        e.preventDefault();
        const m = $('#lm'),
          sb = f.querySelector('button.btn');
        if (sb && sb.disabled) return;
        if (sb) sb.disabled = true;
        m.textContent = '';
        try {
          const fd = Object.fromEntries(new FormData(f)),
            svc = fd.service || '';
          const r = /^Job: /.test(svc)
            ? await TT.send('applications', {
                name: fd.name,
                phone: fd.phone,
                email: fd.email,
                job_title: svc.slice(5),
                job_slug: new URLSearchParams(location.search).get('s') || '',
                message: fd.message,
                website: fd.website
              })
            : await TT.send('leads', {
                form: 'budget' in fd ? 'quote' : 'contact',
                name: fd.name,
                phone: fd.phone,
                email: fd.email,
                service: svc,
                budget: fd.budget || '',
                message: fd.message,
                website: fd.website
              });
          if (!r.ok) throw { status: r.status, kind: r.kind, msg: r.data && r.data.message };
          f.reset();
          m.textContent = FV('thanks', 'Thank you. We will contact you shortly.');
          clearTimeout(f._t);
          f._t = setTimeout(() => {
            m.textContent = '';
          }, 8000);
        } catch (x) {
          /* the entered data stays in the form; only a confirmed server acceptance (above) shows the thank-you text */
          m.textContent =
            x && x.msg && ['invalid', 'conflict', 'rate'].includes(x.kind)
              ? x.msg
              : x && x.kind === 'invalid'
                ? FV('invalid', 'Please check your details and try again.')
                : x && x.kind === 'rate'
                  ? FV('rate', 'Too many attempts. Please try again in a few minutes.')
                  : x && x.kind === 'unsupported'
                    ? FV('unsupported', 'Online submission is not available right now. Please call or WhatsApp us.')
                    : FV('fail', 'Could not send. Your details are still here: please try again, or call or WhatsApp us.');
        } finally {
          if (sb) sb.disabled = false;
        }
      };
  }
  const TYPE_LBL = {
    product: 'Products',
    service: 'Services',
    solution: 'Solutions',
    industry: 'Industries',
    casestudy: 'Case studies',
    post: 'Insights',
    job: 'Careers',
    location: 'Locations'
  };
  function localSeo() {
    return `<section class="seo-local" aria-labelledby="sl-h"><div class="w"><div class="sl-head"><h2 id="sl-h">Software development services in Bilaspur</h2><p class="lead">Siddhi Softwares is a software company based in Bilaspur, Chhattisgarh. We build custom software, websites and mobile apps, and ready products for transport, schools and clinics, for businesses in Bilaspur and across Chhattisgarh.</p></div><div class="sl-g">
<article><h3>Software solutions for transport businesses</h3><p>Bookings, lorry receipts, freight, e-way bills and accounts in one system for transporters and fleet owners.</p><a href="transport-management-software/">Transport management software →</a></article>
<article><h3>Digital solutions for schools and educational institutions</h3><p>Admissions, attendance, fees, exams and parent updates from one student record.</p><a href="school-management-software/">School management software →</a></article>
<article><h3>Custom software for local businesses</h3><p>Applications, dashboards and integrations built around how your business actually works.</p><a href="custom-software-development/">Custom software development →</a></article>
<article><h3>Billing software for business workflows</h3><p>Plan billing records, reports and integrations around the way your team works.</p><a href="billing-software/">Custom billing software →</a></article>
<article><h3>Serving businesses across Chhattisgarh</h3><p>Our office is in Bilaspur. We also work with companies in businesses across Chhattisgarh through online meetings and demos.</p><a href="software-development-company-chhattisgarh/">Software development in Chhattisgarh →</a></article></div></div></section>`;
  }
  function seoFoot() {
    const L = [
      ['software-company-bilaspur/', 'Software company in Bilaspur'],
      ['software-development-company-chhattisgarh/', 'Software development in Chhattisgarh'],
      ['transport-management-software/', 'Transport management software'],
      ['school-management-software/', 'School management software'],
      ['hospital-management-software/', 'Hospital management software'],
      ['clinic-management-software/', 'Clinic management software'],
      ['custom-software-development/', 'Custom software development'],
      ['website-development/', 'Website development'],
      ['mobile-app-development/', 'Mobile app development'],
      ['billing-software/', 'Custom billing software'],
      ['blog/', 'Blog']
    ];
    return `<div class="ft2-seo"><b>Software services</b>${L.map((a) => `<a href="${a[0]}">${a[1]}</a>`).join('')}</div>`;
  }
  function seo() {
    const S = window.SEO,
      s = db.settings,
      H = document.head,
      loc = /^(localhost|127\.)/.test(location.hostname),
      live = S.isProd(location.hostname),
      it =
        PAGE === 'detail'
          ? db.items.find((x) => x.type === Q.get('t') && x.slug === Q.get('s') && x.published !== false)
          : null,
      base = S.PROD_URL,
      abs = S.abs;
    /* canonical always uses the production address from assets/js/seo-config.js, never the address the page happens to be opened on (GitHub Pages, localhost) */
    const file = location.pathname.split('/').pop() || 'index.html',
      own = it && it.canonical && /^https?:\/\//.test(it.canonical) ? it.canonical : '',
      can =
        own ||
        (PAGE === 'home' || file === 'index.html'
          ? base + '/'
          : base + '/' + file + (OWN || /^(contact|schedule)\.html$/.test(file) ? '' : location.search));
    if (PAGE === 'home') document.title = S.HOME.title;
    const meta = (n, v, a) => {
      if (!v) return;
      a = a || 'name';
      let m = H.querySelector(`meta[${a}="${n}"]`);
      if (!m) {
        m = document.createElement('meta');
        m.setAttribute(a, n);
        H.append(m);
      }
      m.setAttribute('content', v);
    };
    const desc = PAGE === 'home' ? S.HOME.desc : (it && (it.seoDesc || it.excerpt)) || s.defaultDesc || '',
      kw = (it && it.keywords) || s.keywords || '',
      im = abs((it && it.image) || s.ogImage || 'assets/img/brand/logo.png');
    meta('description', desc);
    meta('keywords', kw);
    if (it && it.noindex && live) meta('robots', 'noindex,nofollow');
    meta('google-site-verification', s.gscVerify || S.GSC_VERIFY);
    meta('msvalidate.01', s.bingVerify);
    meta('og:title', document.title, 'property');
    meta('og:description', desc, 'property');
    meta('og:image', im, 'property');
    meta('og:type', it && (it.type === 'post' || it.type === 'casestudy') ? 'article' : 'website', 'property');
    meta('og:url', can, 'property');
    meta('og:site_name', s.brand, 'property');
    meta('og:locale', 'en_IN', 'property');
    meta('twitter:card', im ? 'summary_large_image' : 'summary');
    meta('twitter:title', document.title);
    meta('twitter:description', desc);
    meta('twitter:image', im);
    let l = H.querySelector('link[rel=canonical]');
    if (!l) {
      l = document.createElement('link');
      l.rel = 'canonical';
      H.append(l);
    }
    l.href = can;
    /* structured data: replace (never duplicate) what the static HTML carries */
    H.querySelectorAll('script[type="application/ld+json"][data-s]').forEach((n) => n.remove());
    const ld = [];
    if (PAGE === 'home') {
      ld.push(S.entity(), S.website());
    } else if (PAGE === 'contact') ld.push(S.entity());
    const crumbList = [['Home', base + '/']];
    if (TYPE_LBL[Q.get('t')] && (PAGE === 'detail' || PAGE === 'list'))
      crumbList.push([TYPE_LBL[Q.get('t')], base + '/' + lst(Q.get('t'))]);
    if (it) {
      crumbList.push([it.title, can]);
      ld.push(S.breadcrumb(crumbList));
      if (it.type === 'post' || it.type === 'casestudy') {
        const a = {
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: String(it.seoTitle || it.title).slice(0, 110),
          description: desc,
          image: im || undefined,
          inLanguage: 'en-IN',
          author: { '@type': 'Organization', name: s.brand, url: base + '/' },
          publisher: {
            '@type': 'Organization',
            '@id': S.orgId(),
            name: s.brand,
            logo: { '@type': 'ImageObject', url: abs('assets/img/brand/logo.png') }
          },
          mainEntityOfPage: { '@type': 'WebPage', '@id': can }
        };
        if (it.date) {
          a.datePublished = it.date;
          a.dateModified = it.date;
        }
        ld.push(a);
      } else if (['service', 'solution', 'product'].includes(it.type))
        ld.push({
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: it.title,
          serviceType: it.title,
          description: desc,
          url: can,
          image: im || undefined,
          provider: { '@id': S.orgId() },
          areaServed: S.areaServed()
        });
    } else if (PAGE === 'list' && crumbList.length > 1) ld.push(S.breadcrumb(crumbList));
    ld.forEach((o) => {
      const sc = document.createElement('script');
      sc.type = 'application/ld+json';
      sc.setAttribute('data-s', '1');
      sc.text = JSON.stringify(o);
      H.append(sc);
    });
    /* analytics and custom head code only on the production domain, only when an ID has been added (assets/js/seo-config.js or Admin > Settings) */
    const ga = s.gaId || S.GA4_ID;
    if (live && !loc) {
      if (/^G-[A-Z0-9]+$/i.test(ga || '')) {
        const g = document.createElement('script');
        g.async = true;
        g.src = 'https://www.googletagmanager.com/gtag/js?id=' + ga;
        H.append(g);
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
          dataLayer.push(arguments);
        };
        gtag('js', new Date());
        gtag('config', ga, { allow_google_signals: false, allow_ad_personalization_signals: false });
      }
      if (s.headCode) {
        const t = document.createElement('template');
        t.innerHTML = s.headCode;
        [...t.content.childNodes].forEach((n) => {
          if (n.nodeName === 'SCRIPT') {
            const c = document.createElement('script');
            [...n.attributes].forEach((a) => c.setAttribute(a.name, a.value));
            c.text = n.text;
            H.append(c);
          } else H.append(n);
        });
      }
    }
  }
  const lazyImgs = (h) => {
    let n = 0;
    return String(h).replace(/<img\s/g, (m) => (++n <= 4 ? m : '<img loading="lazy" decoding="async" '));
  };
  const loadDemo = () =>
    window.DEMO
      ? Promise.resolve()
      : new Promise((r) => {
          const x = document.createElement('script');
          x.src = 'assets/js/content.js?v=133';
          x.onload = x.onerror = () => r();
          document.head.append(x);
        });
  (async () => {
    let demoMode = false;
    if (!db.items.length) {
      await loadDemo();
      db = window.DEMO || db;
      demoMode = true;
    } /* Videos live in the frontend (no backend needed): slug -> YouTube id. A video set in Admin still wins. */
    const FRONT_VIDEOS = {
      '9oWfCp6Bwdo': [
        'for-transport-industries',
        'transport-and-logistics',
        'itrans-transport-management',
        'itrans-truck-transport-management-on-web-and-mobile'
      ],
      'KaDF-aD8PUI': ['startups-and-small-business'],
      '02fv6ygVGmg': ['retail-and-e-commerce'],
      gHLVlmS_ScM: ['healthcare-and-clinics'],
      Gzd_ccMZDDY: [
        'school-management-application',
        'school-management-application-with-20-modules',
        'for-educational-studies',
        'education-and-coaching'
      ],
      '3_--_jAy1UA': ['software-consultancy'],
      'TO8PAGeH-1Q': ['for-power-plants', 'energy-and-power'],
      KyQKNXXefX0: ['booking-engines'],
      '4nvmunmmLYs': ['saas-services', 'cloud-services', 'web-application-development']
    };
    /* with a live backend the videos come from Admin (Video field of each page); this list is only the no-backend fallback */
    if (demoMode)
      try {
        for (const [id, sl] of Object.entries(FRONT_VIDEOS))
          for (const i of db.items)
            if (
              sl.includes(i.slug) &&
              ['product', 'solution', 'industry', 'service', 'casestudy'].includes(i.type) &&
              !i.video
            )
              i.video = 'https://youtu.be/' + id;
      } catch (e) {}
    window.SITE_DB = db;
    window.SITE_TX = TX;
    applyTexts();
    try {
      window.SKFonts.apply(db.settings);
      window.SKFonts.save(db.settings);
    } catch (e) {}
    try {
      const ic = document.querySelector('link[rel=icon]'),
        lg = db.settings && db.settings.logo;
      if (ic && lg) ic.href = String(lg).replace(/^\/assets\//, 'assets/');
    } catch (e) {}
    let okr = true;
    try {
      document.getElementById('app').innerHTML = lazyImgs({ home, list: listPage, detail, contact, schedule }[PAGE]());
    } catch (e) {
      okr = false;
      console.error('[SIDDHI] page render failed', e);
      document.getElementById('app').innerHTML =
        '<div class="boot"><p>Sorry, this page could not load properly.</p><p><a class="btn" href="javascript:location.reload()">Reload</a> <a class="btn ghost" href="index.html">Go home</a></p></div>';
    }
    if (okr)
      try {
        seo();
      } catch (e) {
        console.warn('SEO', e);
      }
    if (okr) {
      try {
        wire();
      } catch (e) {
        console.error('[SIDDHI] wire failed', e);
      }
      try {
        wireLanding();
      } catch (e) {
        console.error('[SIDDHI] landing wire failed', e);
      }
    }
    window.dispatchEvent(new Event('sitedata'));
  })();
})();

/* footer stair stack: play the rise animation when it scrolls into view */
(function () {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('in', e.isIntersecting)), {
    threshold: 0.25
  });
  const scan = () =>
    document.querySelectorAll('.ft2-stk:not([data-o])').forEach((el) => {
      el.dataset.o = 1;
      el.classList.add('rdy');
      io.observe(el);
    });
  scan();
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();

/* Our domains: soft light follows the cursor over a card */
(function () {
  var raf = 0;
  document.addEventListener(
    'pointermove',
    function (e) {
      var c = e.target && e.target.closest && e.target.closest('.dmc');
      if (!c || raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', e.clientX - r.left + 'px');
        c.style.setProperty('--my', e.clientY - r.top + 'px');
      });
    },
    { passive: true }
  );
})();

/* v119 safety net: a block that is already above the bottom of the screen must never stay hidden (tall blocks / fast scroll / odd mobile browsers) */
(function () {
  var t = 0;
  function sweep() {
    t = 0;
    var vh = innerHeight || 800;
    document.querySelectorAll('.lr:not(.in),.rv:not(.in)').forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.height > 0 && r.top < vh - 20) e.classList.add('in');
    });
  }
  function q() {
    if (!t) t = setTimeout(sweep, 120);
  }
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', q);
  addEventListener('load', function () {
    setTimeout(sweep, 600);
  });
  setInterval(sweep, 2500);
})();
