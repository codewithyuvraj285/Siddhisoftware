/* v77: "See iTrans at work" block for the transport pages.
   Adds (nothing is removed) to the Transport Industry product and the iTrans solution page:
     1. Freight Payment Voucher screenshot + text beside it
     2. Daily Dispatch & Chalan Entry screenshot + text beside it
     3. Dashboard with graphs (trips, load mix, top routes, freight billed vs paid) with text beside it
     4. A short "From weighbridge to payment" step list
   Screenshots: assets/img/transport/freight-voucher.jpg and dispatch-chalan-entry.jpg
   Dashboard figures are sample data for illustration (labelled on the page). Charts are inline SVG, no library.
   Safe to run twice: the block starts with the marker <!--v77-->. server.js runs it once (flag db.content77). */
(function () {
  'use strict';

  const MARK = '<!--v77-->';

  /* ---------- small chart helpers (viewBox units = pixels at normal size) ---------- */
  const MONTHS = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const TRIPS = [820, 905, 960, 1040, 1150, 1284];
  const BILLED = [31, 34, 36, 41, 44, 48.6];
  const PAID = [27, 31, 33, 36, 40, 42.1];
  const MIX = [
    ['Full load', 58, '#a45cff'],
    ['DO lifting', 27, '#f6a200'],
    ['Part load', 15, '#19c3e6']
  ];
  const ROUTES = [
    ['Gevra to Raipur', 296],
    ['Dipka to Bilaspur', 241],
    ['Kusmunda to Champa', 188],
    ['Korba to Raigarh', 164],
    ['Baikunthpur to Surajpur', 121]
  ];
  const f1 = (n) => (Math.round(n * 10) / 10).toString();

  function areaChart() {
    const W = 580,
      H = 176,
      pl = 38,
      pr = 14,
      pt = 14,
      pb = 24,
      pw = W - pl - pr,
      ph = H - pt - pb,
      max = 1500;
    const x = (i) => pl + (i * pw) / (TRIPS.length - 1),
      y = (v) => pt + ph - (v / max) * ph;
    const pts = TRIPS.map((v, i) => [x(i), y(v)]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + f1(p[0]) + ' ' + f1(p[1])).join(' ');
    const area = line + ' L' + f1(x(TRIPS.length - 1)) + ' ' + f1(pt + ph) + ' L' + f1(pl) + ' ' + f1(pt + ph) + ' Z';
    let g = '';
    [0, 500, 1000, 1500].forEach((t) => {
      g +=
        '<line x1="' +
        pl +
        '" x2="' +
        (W - pr) +
        '" y1="' +
        f1(y(t)) +
        '" y2="' +
        f1(y(t)) +
        '"/><text x="' +
        (pl - 6) +
        '" y="' +
        f1(y(t) + 3.5) +
        '" text-anchor="end">' +
        (t ? t.toLocaleString('en-US') : '0') +
        '</text>';
    });
    const xl = MONTHS.map(
      (m, i) => '<text x="' + f1(x(i)) + '" y="' + (H - 6) + '" text-anchor="middle">' + m + '</text>'
    ).join('');
    const dots = pts.map((p) => '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="3.4"/>').join('');
    const last = pts[pts.length - 1];
    return (
      '<svg viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" role="img" aria-label="Trips per month, July to December: 820, 905, 960, 1,040, 1,150 and 1,284 (sample data)">' +
      '<defs><linearGradient id="txAr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a45cff" stop-opacity=".45"/><stop offset="1" stop-color="#a45cff" stop-opacity="0"/></linearGradient></defs>' +
      '<g class="tx-grid">' +
      g +
      '</g><g class="tx-axis">' +
      xl +
      '</g>' +
      '<path class="tx-area" d="' +
      area +
      '" fill="url(#txAr)"/><path class="tx-ln" d="' +
      line +
      '" fill="none" stroke="#a45cff" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<g class="tx-dots" fill="#1b252d" stroke="#a45cff" stroke-width="2">' +
      dots +
      '</g>' +
      '<text class="tx-val" x="' +
      f1(last[0] - 8) +
      '" y="' +
      f1(last[1] - 10) +
      '" text-anchor="end">1,284</text></svg>'
    );
  }

  function barChart() {
    const W = 580,
      H = 176,
      pl = 38,
      pr = 14,
      pt = 14,
      pb = 24,
      pw = W - pl - pr,
      ph = H - pt - pb,
      max = 60;
    const gw = pw / MONTHS.length,
      bw = 20,
      y = (v) => pt + ph - (v / max) * ph;
    let g = '';
    [0, 20, 40, 60].forEach((t) => {
      g +=
        '<line x1="' +
        pl +
        '" x2="' +
        (W - pr) +
        '" y1="' +
        f1(y(t)) +
        '" y2="' +
        f1(y(t)) +
        '"/><text x="' +
        (pl - 6) +
        '" y="' +
        f1(y(t) + 3.5) +
        '" text-anchor="end">' +
        t +
        '</text>';
    });
    let bars = '',
      xl = '';
    MONTHS.forEach((m, i) => {
      const cx = pl + gw * i + gw / 2;
      bars +=
        '<rect class="tx-bar" style="--d:' +
        i * 70 +
        'ms" x="' +
        f1(cx - bw - 2) +
        '" y="' +
        f1(y(BILLED[i])) +
        '" width="' +
        bw +
        '" height="' +
        f1(pt + ph - y(BILLED[i])) +
        '" rx="3" fill="#f6a200"/>' +
        '<rect class="tx-bar" style="--d:' +
        (i * 70 + 35) +
        'ms" x="' +
        f1(cx + 2) +
        '" y="' +
        f1(y(PAID[i])) +
        '" width="' +
        bw +
        '" height="' +
        f1(pt + ph - y(PAID[i])) +
        '" rx="3" fill="#36d399"/>';
      xl += '<text x="' + f1(cx) + '" y="' + (H - 6) + '" text-anchor="middle">' + m + '</text>';
    });
    return (
      '<svg viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" role="img" aria-label="Freight billed against freight paid in lakh rupees per month (sample data)"><g class="tx-grid">' +
      g +
      '</g><g class="tx-axis">' +
      xl +
      '</g>' +
      bars +
      '</svg>'
    );
  }

  function donut() {
    const r = 50,
      C = 2 * Math.PI * r;
    let off = 0,
      segs = '';
    MIX.forEach((m) => {
      const len = (C * m[1]) / 100;
      segs +=
        '<circle class="tx-seg" cx="70" cy="70" r="' +
        r +
        '" fill="none" stroke="' +
        m[2] +
        '" stroke-width="20" stroke-dasharray="' +
        f1(len - 2) +
        ' ' +
        f1(C - len + 2) +
        '" stroke-dashoffset="' +
        f1(-off) +
        '" transform="rotate(-90 70 70)"/>';
      off += len;
    });
    return (
      '<svg viewBox="0 0 140 140" role="img" aria-label="Load mix: full load 58 percent, DO lifting 27 percent, part load 15 percent (sample data)">' +
      '<circle cx="70" cy="70" r="' +
      r +
      '" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="20"/>' +
      segs +
      '<text class="tx-dn" x="70" y="68" text-anchor="middle">1,284</text><text class="tx-ds" x="70" y="83" text-anchor="middle">trips</text></svg>'
    );
  }

  function routes() {
    const max = ROUTES[0][1];
    return (
      '<ul class="tx-routes">' +
      ROUTES.map(
        (r, i) =>
          '<li><span>' +
          r[0] +
          '</span><i style="--w:' +
          Math.round((r[1] / max) * 100) +
          '%;--d:' +
          i * 80 +
          'ms"></i><b>' +
          r[1] +
          '</b></li>'
      ).join('') +
      '</ul>'
    );
  }

  /* ---------- the block ---------- */
  function block() {
    const chrome = (url) => '<div class="tx-bar-top"><i></i><i></i><i></i><span>' + url + '</span></div>';
    const kpi = (l, v, d, up) =>
      '<div class="tx-kpi"><small>' +
      l +
      '</small><b>' +
      v +
      '</b><em class="' +
      (up ? 'up' : 'dn') +
      '">' +
      d +
      '</em></div>';
    const note = (h, p, bl) =>
      '<div class="tx-note"><h4>' +
      h +
      '</h4><p>' +
      p +
      '</p>' +
      (bl ? '<ul class="tx-list">' + bl.map((x) => '<li>' + x + '</li>').join('') + '</ul>' : '') +
      '</div>';

    return (
      MARK +
      '<section class="tx-show">' +
      '<h2>See iTrans at work</h2>' +
      '<p>These are screens from the iTrans application. Whatever your team enters once at the dispatch desk or the weighbridge flows on into the freight voucher, the bill and the accounts, so nobody types the same figure twice.</p>' +
      /* 1. freight voucher */
      '<div class="tx-row lr">' +
      '<figure class="tx-fig tx-glow"><img src="assets/img/transport/freight-voucher.jpg" width="620" height="416" loading="lazy" alt="iTrans Freight Payment Voucher screen with the Daily Dispatch and Chalan Entry screen in front of it"></figure>' +
      '<div class="tx-txt"><span class="tx-eye">The iTrans freight voucher</span><h3>Pay vehicle owners correctly, every time</h3>' +
      '<ul class="tx-list">' +
      '<li>Adds up challans and works out net freight, actual freight and TDS.</li>' +
      '<li>Takes off shortage, fuel and cash advances, then shows the final payable amount.</li>' +
      '<li>Choose the owner and a date range, and the challans of that period are listed, ready to select.</li>' +
      '<li>Challans can be scanned in, so weights and rates are not typed again.</li>' +
      '</ul></div></div>' +
      /* 2. dispatch entry */
      '<div class="tx-row tx-rev lr">' +
      '<div class="tx-txt"><span class="tx-eye">Daily dispatch and chalan entry</span><h3>One clean entry at the dispatch desk</h3>' +
      '<ul class="tx-list">' +
      '<li>Scan the challan or pick the dispatch location, then fill in vehicle, owner, D.O. and permit, consignee and route.</li>' +
      '<li>Gross, tare and net weight, received weight and shortage quantity stay on the same challan.</li>' +
      '<li>Mines and other cash advances, fuel pump, litres and fuel rate are recorded with the trip, so they can be adjusted at payment time.</li>' +
      '<li>The permit balance is shown against the D.O. while the challan is being entered.</li>' +
      '</ul></div>' +
      '<figure class="tx-fig"><div class="tx-browser">' +
      chrome('app.itransport.in/dispatch') +
      '<img src="assets/img/transport/dispatch-chalan-entry.jpg" width="1600" height="826" loading="lazy" alt="iTrans Daily Dispatch and Chalan Entry form with weights, advances and fuel fields"></div></figure>' +
      '</div>' +
      /* 3. dashboard + content beside it */
      '<div class="tx-row tx-dashrow lr">' +
      '<div class="tx-dash"><div class="tx-browser tx-dark">' +
      chrome('app.itransport.in/dashboard') +
      '<div class="tx-in">' +
      '<div class="tx-head"><b>Operations dashboard</b><span>Sample data</span></div>' +
      '<div class="tx-kpis">' +
      kpi('Trips this month', '1,284', '&#9650; 11.7% vs Nov', 1) +
      kpi('Net freight', '&#8377;48.6 L', '&#9650; 10.5% vs Nov', 1) +
      kpi('TDS deducted', '&#8377;0.97 L', 'on freight vouchers', 1) +
      kpi('Payable pending', '&#8377;6.5 L', 'billed less paid', 0) +
      '</div>' +
      '<div class="tx-card"><div class="tx-ct"><b>Trips per month</b><small>Jul to Dec</small></div>' +
      areaChart() +
      '</div>' +
      '<div class="tx-two">' +
      '<div class="tx-card"><div class="tx-ct"><b>Load mix</b><small>this month</small></div><div class="tx-mix">' +
      donut() +
      '<ul class="tx-leg">' +
      MIX.map((m) => '<li><i style="background:' + m[2] + '"></i>' + m[0] + '<b>' + m[1] + '%</b></li>').join('') +
      '</ul></div></div>' +
      '<div class="tx-card"><div class="tx-ct"><b>Top routes</b><small>trips this month</small></div>' +
      routes() +
      '</div>' +
      '</div>' +
      '<div class="tx-card"><div class="tx-ct"><b>Freight billed and paid</b><small>&#8377; lakh</small><span class="tx-key"><i style="background:#f6a200"></i>Billed<i style="background:#36d399"></i>Paid</span></div>' +
      barChart() +
      '</div>' +
      '</div></div>' +
      '<p class="tx-cap">Figures shown are sample data for illustration.</p></div>' +
      '<div class="tx-txt tx-notes"><span class="tx-eye">The iTrans dashboard</span><h3>The owner&#8217;s view, on one screen</h3>' +
      note(
        'How busy are we?',
        'Trips per month show whether work is growing, without anyone counting challans at month end.'
      ) +
      note(
        'What kind of work is it?',
        'See the split between full load, DO lifting and part load, so you know where your trucks earn the most.'
      ) +
      note(
        'Which routes matter?',
        'The busiest routes sit at the top. Use them to plan vehicles, rates and fuel pumps.'
      ) +
      note(
        'Are we being paid, and are we paying?',
        'Freight billed and freight paid are placed side by side, so a growing gap is seen early and followed up.',
        [
          'Freight vouchers, TDS and advances feed these numbers.',
          'Open the same view on your phone when you are away from the office.'
        ]
      ) +
      '</div></div>' +
      /* 4. steps */
      '<h3 class="tx-h3">From weighbridge to payment</h3>' +
      '<ol class="sv-steps">' +
      '<li><strong>Dispatch.</strong> The challan is entered at the loading point with weights, advances and fuel.</li>' +
      '<li><strong>Receive.</strong> Received weight and shortage are recorded when the load reaches its destination.</li>' +
      '<li><strong>Voucher.</strong> The challans of an owner are added up, and shortage, fuel and advances come off.</li>' +
      '<li><strong>Pay and review.</strong> The final amount is paid, the ledger is updated and the dashboard shows the result.</li>' +
      '</ol>' +
      '</section>'
    );
  }

  /* insert before these headings (first one found) */
  const TARGETS = {
    'for-transport-industries': '<h2>Why it matters in India today</h2>',
    'itrans-transport-management': '<h2>Why a TMS is important</h2>'
  };

  function apply(items) {
    let n = 0;
    const b = block();
    items.forEach((i) => {
      const at = TARGETS[i.slug];
      if (!at || typeof i.body !== 'string' || i.body.indexOf(MARK) >= 0) return;
      const k = i.body.indexOf(at);
      i.body = k >= 0 ? i.body.slice(0, k) + b + i.body.slice(k) : i.body + b;
      n++;
    });
    return n;
  }

  const EX = { apply, block, MARK };
  if (typeof module !== 'undefined' && module.exports) module.exports = EX;
  else window.CX77 = EX; /* also loaded by the website (assets/js/transport-showcase.js) so old backend data gets the block too */
})();
