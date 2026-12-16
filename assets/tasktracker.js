/* Website forms -> BACKEND (/api/lead). window.TT keeps the same interface the pages already use:
     TT.send(path, body) -> Promise<{ok, status, data}>   path = 'leads' | 'applications' | 'demos'
     TT.booked()         -> Promise<string[]>             already booked demo slots (ISO strings)
   With a backend (config.js > API_BASE) everything goes to the backend: it saves the lead in Admin > Leads,
   sends the e-mail / WhatsApp alerts and forwards it to Task Tracker (key stays on the server).
   Without a backend it falls back to the old direct Task Tracker route. */
(function () {
  var CFG = window.SITE_CONFIG || {}, API = String(CFG.API_BASE || '').replace(/\/$/, '');
  var DIRECT = 'https://tasktracker.softwaresiddhi.com/api/public/siddhi';
  var rid = function (p) { return p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); };
  var page = function () { return (location.pathname.split('/').pop() || 'index.html') + location.search; };
  var cut = function (v, n) { return String(v == null ? '' : v).trim().slice(0, n); };
  var wait = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };

  function req(url, opt, ms) {
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, ms || 20000);
    opt = opt || {}; if (ac) opt.signal = ac.signal;
    return fetch(url, opt).then(function (r) {
      clearTimeout(t);
      return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, status: r.status, data: data }; });
    }, function () { clearTimeout(t); return { ok: false, status: 0, data: {} }; });
  }

  /* ---------- backend route ---------- */
  function toLead(path, b) {
    var L = { name: cut(b.name, 80), phone: cut(b.phone, 20), email: cut(b.email, 120), website: b.website || '' };
    if (path === 'demos') {
      L.service = cut(b.service || 'Schedule a demo', 150);
      L.slot = b.slot;
      L.message = cut([b.timezone ? 'Customer time zone: ' + b.timezone : '', b.guests ? 'Guests: ' + b.guests : '', b.notes ? 'Notes: ' + b.notes : ''].filter(Boolean).join('\n'), 1000);
    } else if (path === 'applications') {
      L.service = cut('Job: ' + (b.job_title || ''), 150);
      L.message = cut(b.message, 1000);
    } else if (b.form === 'chatbot') {
      L.service = cut('Chatbot: ' + (b.service || 'enquiry'), 150);
      L.budget = cut(b.budget, 60);
      L.message = cut([b.message, b.business && 'Business: ' + b.business, b.stage && 'Stage: ' + b.stage, b.start && 'Start: ' + b.start,
        b.suggested && 'Suggested: ' + b.suggested, b.contact_via && 'Contact via: ' + b.contact_via].filter(Boolean).join('\n'), 1000);
    } else {
      L.service = cut(b.service, 150);
      L.budget = cut(b.budget, 60);
      L.message = cut(b.message, 1000);
    }
    return L;
  }
  function viaBackend(path, body) {
    var payload = JSON.stringify(toLead(path, body));
    var go = function () { return req(API + '/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload }); };
    return go().then(function (r) {
      /* network / server error: one retry (the backend ignores an identical lead sent within a minute, so never twice) */
      return r.status === 0 || r.status >= 500 ? wait(1500).then(go) : r;
    }).then(function (r) {
      var d = r.data || {};
      /* same shape the pages already expect: data.message = text to show, data.mail = confirmation mail sent */
      return { ok: r.ok, status: r.status === 400 ? 422 : r.status, data: { message: d.error || d.message || '', mail: !!d.mail } };
    });
  }

  /* ---------- old direct route (only when no backend address is set) ---------- */
  function post(path, body) {
    return req(DIRECT + '/' + path, { method: 'POST', mode: 'cors', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(body) });
  }
  function viaDirect(path, body) {
    body = Object.assign({ page: page() }, body);
    if (!body.id) body.id = rid(path === 'demos' ? 'D' : path === 'applications' ? 'J' : 'L');
    return post(path, body).then(function (r) { return r.status === 0 || r.status >= 500 ? wait(1500).then(function () { return post(path, body); }) : r; });
  }

  function send(path, body) {
    return (API ? viaBackend(path, body) : viaDirect(path, body)).then(function (r) {
      if (!r.ok) console.warn('[leads] ' + path + ' failed: status ' + r.status + (r.status === 0 ? ' (network/CORS blocked)' : ''), r.data);
      return r;
    });
  }

  function booked() {
    var url = API ? API + '/api/booked' : DIRECT + '/booked-slots';
    return req(url, { cache: 'no-store' }, 8000).then(function (r) { return r.ok && Array.isArray(r.data) ? r.data : []; });
  }

  window.TT = { send: send, booked: booked };
})();
