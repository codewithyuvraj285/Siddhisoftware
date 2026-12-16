/* Website forms -> Task Tracker (https://tasktracker.softwaresiddhi.com). No key needed: the server
   only accepts this website's origin. TT.send(path, body) -> Promise<{ok, status, data}>; TT.booked() -> Promise<string[]> */
(function () {
  var BASE = 'https://tasktracker.softwaresiddhi.com/api/public/siddhi';
  var rid = function (p) { return p + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); };
  var page = function () { return (location.pathname.split('/').pop() || 'index.html') + location.search; };

  function post(path, body) {
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, 20000);
    return fetch(BASE + '/' + path, {
      method: 'POST', mode: 'cors', signal: ac ? ac.signal : undefined,
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) {
      clearTimeout(t);
      return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, status: r.status, data: data }; });
    }, function () { clearTimeout(t); return { ok: false, status: 0, data: {} }; });
  }

  function send(path, body) {
    body = Object.assign({ page: page() }, body);
    if (!body.id) body.id = rid(path === 'demos' ? 'D' : path === 'applications' ? 'J' : 'L'); // one id per submission
    return post(path, body).then(function (r) {
      // network error or server error: one retry with the same id (never a duplicate)
      return r.status === 0 || r.status >= 500
        ? new Promise(function (ok) { setTimeout(ok, 1500); }).then(function () { return post(path, body); })
        : r;
    }).then(function (r) {
      if (!r.ok) console.warn('[TT] ' + path + ' failed: status ' + r.status + (r.status === 0 ? ' (network/CORS blocked)' : ''), r.data);
      return r;
    });
  }

  function booked() {
    var ac = window.AbortController ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, 8000);
    return fetch(BASE + '/booked-slots', { cache: 'no-store', signal: ac ? ac.signal : undefined })
      .then(function (r) { clearTimeout(t); return r.ok ? r.json() : []; })
      .catch(function () { clearTimeout(t); return []; });
  }

  window.TT = { send: send, booked: booked };
})();
