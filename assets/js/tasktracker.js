/* Website forms -> Task Tracker.  window.TT is the only API the pages use:
     TT.send(path, body) -> Promise<{ok, status, data}>   path = 'leads' | 'applications' | 'demos'
     TT.booked()         -> Promise<string[]>             already booked demo slots (ISO strings)
   Default route : browser -> TASK_TRACKER_URL (config/site.js), no key in the browser.
   Optional route: if API_BASE is set in config/site.js, requests go to that backend (/api/lead, /api/booked) instead. */
(function () {
  var CFG = window.SITE_CONFIG || {},
    API = String(CFG.API_BASE || '').replace(/\/$/, '');
  var DIRECT = String(CFG.TASK_TRACKER_URL || '').replace(/\/$/, '');
  var rid = function (p) {
    return p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  };
  var page = function () {
    return (location.pathname.split('/').pop() || 'index.html') + location.search;
  };
  var cut = function (v, n) {
    return String(v == null ? '' : v)
      .trim()
      .slice(0, n);
  };
  var wait = function (ms) {
    return new Promise(function (ok) {
      setTimeout(ok, ms);
    });
  };

  function req(url, opt, ms) {
    var ac = window.AbortController ? new AbortController() : null,
      t =
        ac &&
        setTimeout(function () {
          ac.abort();
        }, ms || 20000);
    opt = opt || {};
    if (ac) opt.signal = ac.signal;
    return fetch(url, opt).then(
      function (r) {
        clearTimeout(t);
        return r
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            return { ok: r.ok, status: r.status, data: data };
          });
      },
      function () {
        clearTimeout(t);
        return { ok: false, status: 0, data: {} };
      }
    );
  }

  /* ---------- backend route ---------- */
  function toLead(path, b) {
    var L = { name: cut(b.name, 80), phone: cut(b.phone, 20), email: cut(b.email, 120), website: b.website || '' };
    if (path === 'demos') {
      L.service = cut(b.service || 'Schedule a demo', 150);
      L.slot = b.slot;
      L.message = cut(
        [
          b.timezone ? 'Customer time zone: ' + b.timezone : '',
          b.guests ? 'Guests: ' + b.guests : '',
          b.notes ? 'Notes: ' + b.notes : ''
        ]
          .filter(Boolean)
          .join('\n'),
        1000
      );
    } else if (path === 'applications') {
      L.service = cut('Job: ' + (b.job_title || ''), 150);
      L.message = cut(b.message, 1000);
    } else if (b.form === 'chatbot') {
      L.service = cut('Chatbot: ' + (b.service || 'enquiry'), 150);
      L.budget = cut(b.budget, 60);
      L.message = cut(
        [
          b.message,
          b.business && 'Business: ' + b.business,
          b.stage && 'Stage: ' + b.stage,
          b.start && 'Start: ' + b.start,
          b.suggested && 'Suggested: ' + b.suggested,
          b.contact_via && 'Contact via: ' + b.contact_via
        ]
          .filter(Boolean)
          .join('\n'),
        1000
      );
    } else {
      L.service = cut(b.service, 150);
      L.budget = cut(b.budget, 60);
      L.message = cut(b.message, 1000);
    }
    return L;
  }
  function viaBackend(path, body) {
    var payload = JSON.stringify(toLead(path, body));
    var go = function () {
      return req(API + '/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload });
    };
    return go()
      .then(function (r) {
        /* network / server error: one retry (the backend ignores an identical lead sent within a minute, so never twice) */
        return r.status === 0 || r.status >= 500 ? wait(1500).then(go) : r;
      })
      .then(function (r) {
        var d = r.data || {};
        /* same shape the pages already expect: data.message = text to show, data.mail = confirmation mail sent */
        return {
          ok: r.ok,
          status: r.status === 400 ? 422 : r.status,
          data: { message: d.error || d.message || '', mail: !!d.mail }
        };
      });
  }

  /* ---------- direct Task Tracker route (default) ---------- */
  function post(path, body) {
    return req(DIRECT + '/' + path, {
      method: 'POST',
      mode: 'cors',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    });
  }
  function viaDirect(path, body) {
    if (!DIRECT) return Promise.resolve({ ok: false, status: 0, data: {} });
    body = Object.assign({ page: page() }, body);
    if (!body.id) body.id = rid(path === 'demos' ? 'D' : path === 'applications' ? 'J' : 'L');
    return post(path, body).then(function (r) {
      return r.status === 0 || r.status >= 500
        ? wait(1500).then(function () {
            return post(path, body);
          })
        : r;
    });
  }

  function send(path, body) {
    return (API ? viaBackend(path, body) : viaDirect(path, body)).then(function (r) {
      if (!r.ok)
        console.warn(
          '[leads] ' + path + ' failed: status ' + r.status + (r.status === 0 ? ' (network/CORS blocked)' : ''),
          r.data
        );
      return r;
    });
  }

  function booked() {
    var url = API ? API + '/api/booked' : DIRECT && DIRECT + '/booked-slots';
    if (!url) return Promise.resolve([]);
    return req(url, { cache: 'no-store' }, 8000).then(function (r) {
      return r.ok && Array.isArray(r.data) ? r.data : [];
    });
  }

  window.TT = { send: send, booked: booked };
})();
