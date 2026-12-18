/* v78: pictures on the cards of every Service and Solution page.
   - iTrans "Services included in iTrans": Freight management and Customised design use the real iTrans screens;
     Multi-user/multi-branch and Customer support get their own dashboard-style graphics.
   - Every other card grid on Service and Solution pages gets a small dashboard graphic (line, bars, donut, route bars or KPI tiles),
     drawn in the same dark style as the iTrans dashboard. Graphics are inline SVG shapes (no text), so nothing needs translating.
   Cards are changed only when they have no .tx-thumb yet, so it is safe to run twice. server.js runs it once (flag db.content78). */
(function () {
  'use strict';

  const P = '#a45cff',
    A = '#f6a200',
    C = '#19c3e6',
    G = '#36d399';
  const hash = (s) => {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  const rng = (seed) => () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const n1 = (n) => (Math.round(n * 10) / 10).toString();
  const svg = (inner) => '<svg viewBox="0 0 300 130" aria-hidden="true" focusable="false">' + inner + '</svg>';
  const top =
    '<circle cx="14" cy="11" r="3" fill="#ff5f57"/><circle cx="25" cy="11" r="3" fill="#febc2e"/><circle cx="36" cy="11" r="3" fill="#28c840"/><rect x="50" y="6" width="120" height="10" rx="5" fill="#fff" fill-opacity=".1"/>';
  const grid = (y0, y1) =>
    [0, 1, 2, 3]
      .map(
        (k) =>
          '<rect x="14" y="' + n1(y0 + ((y1 - y0) * k) / 3) + '" width="272" height="1" fill="#fff" fill-opacity=".1"/>'
      )
      .join('');

  function line(r) {
    let v = 0.35 + r() * 0.15;
    const pts = [];
    for (let i = 0; i < 7; i++) {
      v = Math.min(0.92, Math.max(0.2, v + 0.04 + (r() - 0.35) * 0.18));
      pts.push([14 + (i * 272) / 6, 112 - v * 76]);
    }
    const d = pts.map((p, i) => (i ? 'L' : 'M') + n1(p[0]) + ' ' + n1(p[1])).join(' ');
    return svg(
      top +
        grid(36, 112) +
        '<path d="' +
        d +
        ' L286 112 L14 112 Z" fill="' +
        P +
        '" fill-opacity=".28"/><path d="' +
        d +
        '" fill="none" stroke="' +
        P +
        '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' +
        pts
          .map(
            (p) =>
              '<circle cx="' +
              n1(p[0]) +
              '" cy="' +
              n1(p[1]) +
              '" r="3" fill="#1b252d" stroke="' +
              P +
              '" stroke-width="2"/>'
          )
          .join('')
    );
  }
  function bars(r) {
    let s = grid(36, 112);
    for (let i = 0; i < 6; i++) {
      const x = 28 + i * 44,
        h1 = 24 + r() * 50,
        h2 = h1 * (0.6 + r() * 0.3);
      s +=
        '<rect x="' +
        x +
        '" y="' +
        n1(112 - h1) +
        '" width="15" height="' +
        n1(h1) +
        '" rx="3" fill="' +
        A +
        '"/><rect x="' +
        (x + 18) +
        '" y="' +
        n1(112 - h2) +
        '" width="15" height="' +
        n1(h2) +
        '" rx="3" fill="' +
        G +
        '"/>';
    }
    return svg(top + s);
  }
  function donut(r) {
    const a = 0.4 + r() * 0.25,
      b = (1 - a) * (0.5 + r() * 0.2),
      cc = 1 - a - b,
      R = 30,
      L = 2 * Math.PI * R;
    let off = 0,
      s = '<circle cx="80" cy="76" r="' + R + '" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="16"/>';
    [
      [a, P],
      [b, A],
      [cc, C]
    ].forEach((m) => {
      const len = L * m[0];
      s +=
        '<circle cx="80" cy="76" r="' +
        R +
        '" fill="none" stroke="' +
        m[1] +
        '" stroke-width="16" stroke-dasharray="' +
        n1(len - 1.5) +
        ' ' +
        n1(L - len + 1.5) +
        '" stroke-dashoffset="' +
        n1(-off) +
        '" transform="rotate(-90 80 76)"/>';
      off += len;
    });
    [
      [P, a],
      [A, b],
      [C, cc]
    ].forEach((m, i) => {
      s +=
        '<rect x="150" y="' +
        (46 + i * 24) +
        '" width="10" height="10" rx="3" fill="' +
        m[0] +
        '"/><rect x="168" y="' +
        (48 + i * 24) +
        '" width="' +
        n1(30 + m[1] * 90) +
        '" height="6" rx="3" fill="#fff" fill-opacity=".28"/>';
    });
    return svg(top + s);
  }
  function hbars(r) {
    let s = '';
    for (let i = 0; i < 4; i++) {
      const w = 70 + r() * 160;
      s +=
        '<rect x="14" y="' +
        (32 + i * 24) +
        '" width="64" height="7" rx="3.5" fill="#fff" fill-opacity=".28"/><rect x="88" y="' +
        (32 + i * 24) +
        '" width="198" height="7" rx="3.5" fill="#fff" fill-opacity=".07"/><rect x="88" y="' +
        (32 + i * 24) +
        '" width="' +
        n1(w) +
        '" height="7" rx="3.5" fill="' +
        (i % 2 ? C : P) +
        '"/>';
    }
    return svg(top + s);
  }
  function kpi(r) {
    let s = '';
    for (let i = 0; i < 3; i++) {
      const x = 14 + i * 94,
        pts = [];
      let v = 0.4;
      for (let k = 0; k < 5; k++) {
        v = Math.min(0.9, Math.max(0.15, v + (r() - 0.4) * 0.35));
        pts.push(x + 8 + k * 17 + ' ' + n1(112 - v * 30));
      }
      s +=
        '<rect x="' +
        x +
        '" y="28" width="86" height="90" rx="8" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".08"/><rect x="' +
        (x + 8) +
        '" y="36" width="34" height="5" rx="2.5" fill="#fff" fill-opacity=".28"/><rect x="' +
        (x + 8) +
        '" y="48" width="' +
        (44 + Math.floor(r() * 20)) +
        '" height="11" rx="3" fill="#fff" fill-opacity=".85"/><polyline points="' +
        pts.join(' ') +
        '" fill="none" stroke="' +
        [G, A, C][i] +
        '" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    return svg(top + s);
  }
  const KINDS = [line, bars, donut, hbars, kpi];

  /* hand-made graphics for two iTrans cards */
  function branchUsers() {
    let s = '';
    [0.86, 0.68, 0.52, 0.38].forEach((w, i) => {
      s +=
        '<rect x="14" y="' +
        (34 + i * 20) +
        '" width="36" height="7" rx="3.5" fill="#fff" fill-opacity=".28"/><rect x="58" y="' +
        (34 + i * 20) +
        '" width="118" height="7" rx="3.5" fill="#fff" fill-opacity=".07"/><rect x="58" y="' +
        (34 + i * 20) +
        '" width="' +
        n1(118 * w) +
        '" height="7" rx="3.5" fill="' +
        [P, C, A, G][i] +
        '"/>';
    });
    [0, 1, 2].forEach((i) => {
      const cx = 214 + i * 30;
      s +=
        '<circle cx="' +
        cx +
        '" cy="58" r="11" fill="' +
        [P, C, A][i] +
        '"/><path d="M' +
        (cx - 17) +
        ' 100 q17 -30 34 0 z" fill="' +
        [P, C, A][i] +
        '" fill-opacity=".85"/>';
    });
    s += '<rect x="196" y="106" width="88" height="6" rx="3" fill="#fff" fill-opacity=".2"/>';
    return svg(top + s);
  }
  function support() {
    return svg(
      top +
        '<rect x="14" y="30" width="130" height="34" rx="9" fill="' +
        P +
        '"/><path d="M28 64 l-2 11 l12 -11 z" fill="' +
        P +
        '"/><rect x="26" y="40" width="90" height="5" rx="2.5" fill="#fff" fill-opacity=".85"/><rect x="26" y="50" width="60" height="5" rx="2.5" fill="#fff" fill-opacity=".55"/>' +
        '<rect x="70" y="76" width="130" height="34" rx="9" fill="' +
        G +
        '"/><path d="M186 110 l4 10 l-13 -10 z" fill="' +
        G +
        '"/><rect x="82" y="86" width="96" height="5" rx="2.5" fill="#fff" fill-opacity=".9"/><rect x="82" y="96" width="64" height="5" rx="2.5" fill="#fff" fill-opacity=".6"/>' +
        '<g transform="translate(212 34)"><rect width="74" height="60" rx="8" fill="#fff" fill-opacity=".06" stroke="#fff" stroke-opacity=".08"/><polyline points="8,46 22,34 34,40 48,22 66,12" fill="none" stroke="' +
        A +
        '" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g>'
    );
  }
  const SHOT = (f, alt) =>
    '<span class="tx-thumb tx-shot"><img src="assets/img/transport/' + f + '" loading="lazy" alt="' + alt + '"></span>';
  const ITRANS = {
    'Freight management': SHOT('freight-voucher.jpg', 'iTrans freight payment voucher screen'),
    'Multi-user and multi-branch': '<span class="tx-thumb">' + branchUsers() + '</span>',
    'Customer support': '<span class="tx-thumb">' + support() + '</span>',
    'Customised design': SHOT('dispatch-chalan-entry.jpg', 'iTrans dispatch and chalan entry form')
  };

  const GRID = /<div class="sv-grid">((?:<div><b>[\s\S]*?<\/b><p>[\s\S]*?<\/p><\/div>)+)<\/div>/g;
  function apply(items) {
    let n = 0;
    items.forEach((i) => {
      if (
        !(i.type === 'service' || i.type === 'solution') ||
        typeof i.body !== 'string' ||
        i.body.indexOf('tx-thumb') >= 0
      )
        return;
      let k = 0;
      const out = i.body.replace(GRID, (m, cards) => {
        const c2 = cards.replace(/<div><b>([\s\S]*?)<\/b>/g, (mm, title) => {
          const plain = title.replace(/<[^>]+>/g, '').trim();
          let th = i.slug === 'itrans-transport-management' && ITRANS[plain];
          if (!th) {
            const kind = KINDS[(hash(i.slug) + k) % KINDS.length];
            th = '<span class="tx-thumb">' + kind(rng(hash(i.slug + plain))) + '</span>';
          }
          k++;
          n++;
          return '<div>' + th + '<b>' + title + '</b>';
        });
        return '<div class="sv-grid tx-img">' + c2 + '</div>';
      });
      i.body = out;
    });
    return n;
  }
  const EX = { apply };
  if (typeof module !== 'undefined' && module.exports) module.exports = EX;
  else
    window.CX78 = EX; /* also loaded by the website (assets/js/card-graphics.js) so old backend data gets the pictures too */
})();
