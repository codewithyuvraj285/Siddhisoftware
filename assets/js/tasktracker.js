/* Website -> Task Tracker client (frontend only, no secret key in the browser).

   window.TT is the only API the pages use:
     TT.send(path, body) -> Promise<{ ok, status, kind, data:{ message } }>
                            path = 'leads' | 'demos' | 'applications'
     TT.booked()         -> Promise<string[]>   already booked demo slots (ISO strings), [] when unavailable

   Result.kind: 'ok' | 'invalid' | 'conflict' | 'auth' | 'rate' | 'server' | 'network' | 'unsupported'
   A page may show success ONLY when result.ok is true (the server answered 2xx).

   Settings come from assets/js/config.js (window.SITE_CONFIG):
     TASK_TRACKER_URL    base URL of the website integration (HTTPS)
     TASK_TRACKER_PATHS  { leads, demos, applications, booked }  paths below the base URL ('' = not available)

   Payload = the documented Task Tracker lead contract:
     external_id, type (lead|demo), source (contact form|chatbot|schedule demo), name, phone, email, service,
     budget, message, created_at, meeting_start, meeting_end (UTC), customer_timezone
   form (required by the server: contact|quote|chatbot|demo|application),
   plus two compatibility aliases for the existing public route: id (= external_id) and slot (= meeting_start).

   Reliability: 15 s timeout, one retry on network/5xx with the SAME external_id, one background retry after 429,
   identical re-submits within 15 min reuse the same external_id, double clicks share one request.
   Privacy: customer data and keys are never written to the console; only a hash of the submission and its id
   are kept in sessionStorage (15 min) for duplicate protection. */
(function () {
  var CFG = window.SITE_CONFIG || {};
  var BASE = String(CFG.TASK_TRACKER_URL || '').replace(/\/+$/, '');
  var PATHS = CFG.TASK_TRACKER_PATHS || {};
  var TIMEOUT = 15000,
    TTL = 15 * 60000,
    SK = 'sk_tt_ids_v2';
  var SOURCES = { contact: 'contact form', quote: 'contact form', chatbot: 'chatbot', demo: 'schedule demo' };

  if (BASE && !/^https:\/\//i.test(BASE)) {
    console.error('[tasktracker] TASK_TRACKER_URL must be an https:// address; submissions are disabled');
    BASE = '';
  }

  var clean = function (v, n) {
    return String(v == null ? '' : v)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/<[^>]*>/g, '')
      .trim()
      .slice(0, n);
  };
  var wait = function (ms) {
    return new Promise(function (ok) {
      setTimeout(ok, ms);
    });
  };
  var result = function (status, kind, message) {
    return { ok: kind === 'ok', status: status, kind: kind, data: { message: message || '' } };
  };

  /* ---------- duplicate protection (hash only, no personal data kept) ---------- */
  var mem = {},
    inflight = {};
  function store() {
    try {
      return JSON.parse(sessionStorage.getItem(SK) || '{}') || {};
    } catch (e) {
      return mem;
    }
  }
  function save(o) {
    mem = o;
    try {
      sessionStorage.setItem(SK, JSON.stringify(o));
    } catch (e) {}
  }
  function hash(s) {
    var h1 = 0xdeadbeef,
      h2 = 0x41c6ce57,
      c;
    for (var i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function rnd() {
    try {
      var a = new Uint32Array(2);
      crypto.getRandomValues(a);
      return a[0].toString(36) + a[1].toString(36);
    } catch (e) {
      return Math.random().toString(36).slice(2, 12);
    }
  }
  function identity(prefix, fields) {
    var fp = hash(fields.map(function (x) { return clean(x, 2000).toLowerCase(); }).join('|'));
    var s = store(),
      now = Date.now();
    Object.keys(s).forEach(function (k) {
      if (!s[k] || now - s[k].t > TTL) delete s[k];
    });
    if (!s[fp]) s[fp] = { id: prefix + '-' + now.toString(36) + '-' + rnd(), created: new Date(now).toISOString(), t: now };
    save(s);
    return { id: s[fp].id, created: s[fp].created };
  }

  /* ---------- payload builders ---------- */
  var emailOk = function (v) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  };
  var tzOk = function (z) {
    try {
      new Intl.DateTimeFormat('en', { timeZone: z });
      return true;
    } catch (e) {
      return false;
    }
  };

  function buildLead(b) {
    var source = SOURCES[b.form === 'chatbot' ? 'chatbot' : b.form === 'quote' ? 'quote' : 'contact'];
    var name = clean(b.name, 80),
      phone = clean(b.phone, 20),
      email = clean(b.email, 120);
    if (!name || !phone) return { error: 'Please enter your name and phone number.' };
    if (phone.replace(/\D/g, '').length < 8) return { error: 'Please enter a valid phone number.' };
    if (email && !emailOk(email)) return { error: 'Please enter a valid email address.' };
    var service = clean(b.service, 140),
      budget = clean(b.budget, 60),
      msg = clean(b.message, 2000);
    if (b.form === 'chatbot') {
      /* the chatbot collects structured answers; they travel in the message so nothing is lost */
      msg = clean(
        [
          msg,
          b.business && 'Business: ' + b.business,
          b.stage && 'Stage: ' + b.stage,
          b.start && 'Start: ' + b.start,
          b.suggested && 'Suggested: ' + b.suggested,
          b.contact_via && 'Contact via: ' + b.contact_via
        ]
          .filter(Boolean)
          .join('\n'),
        2000
      );
    }
    var idn = identity('L', [source, name, phone, email, service, budget, msg]);
    var p = { form: b.form === 'quote' || b.form === 'chatbot' ? b.form : 'contact', external_id: idn.id, id: idn.id, type: 'lead', source: source, name: name, phone: phone, created_at: idn.created };
    if (email) p.email = email;
    if (service) p.service = service;
    if (budget) p.budget = budget;
    if (msg) p.message = msg;
    return { payload: p };
  }

  function buildDemo(b) {
    var name = clean(b.name, 80),
      phone = clean(b.phone, 20),
      email = clean(b.email, 120);
    if (!name || !email || !phone) return { error: 'Please enter your name, email and phone number.' };
    if (!emailOk(email)) return { error: 'Please enter a valid email address.' };
    var s = new Date(b.slot);
    if (isNaN(s) || s.getTime() < Date.now() || s.getTime() > Date.now() + 400 * 864e5)
      return { error: 'Please pick a valid date and time.' };
    var e = new Date(b.slot_end);
    if (isNaN(e) || e <= s || e - s > 8 * 36e5) e = new Date(s.getTime() + 30 * 6e4);
    var tz = clean(b.timezone, 60);
    if (tz === 'Asia/Calcutta') tz = 'Asia/Kolkata';
    if (tz && !tzOk(tz)) tz = '';
    var msg = clean(
      [b.guests && 'Guests: ' + clean(b.guests, 200), b.notes && 'Notes: ' + clean(b.notes, 500)].filter(Boolean).join('\n'),
      2000
    );
    var service = clean(b.service, 140);
    var idn = identity('D', ['schedule demo', name, phone, email, service, s.toISOString()]);
    var p = {
      form: 'demo',
      external_id: idn.id,
      id: idn.id,
      type: 'demo',
      source: 'schedule demo',
      name: name,
      phone: phone,
      email: email,
      created_at: idn.created,
      meeting_start: s.toISOString(),
      slot: s.toISOString(),
      meeting_end: e.toISOString()
    };
    if (service) p.service = service;
    if (msg) p.message = msg;
    if (tz) p.customer_timezone = tz;
    return { payload: p };
  }

  function buildApplication(b) {
    var name = clean(b.name, 80),
      phone = clean(b.phone, 20),
      email = clean(b.email, 120);
    if (!name || !phone) return { error: 'Please enter your name and phone number.' };
    if (email && !emailOk(email)) return { error: 'Please enter a valid email address.' };
    var job = clean(b.job_title, 150),
      msg = clean(b.message, 2000);
    var idn = identity('J', ['application', name, phone, email, job, msg]);
    var p = { form: 'application', external_id: idn.id, id: idn.id, type: 'application', source: 'careers', name: name, phone: phone, created_at: idn.created };
    if (email) p.email = email;
    if (job) p.job_title = job;
    if (clean(b.job_slug, 120)) p.job_slug = clean(b.job_slug, 120);
    if (msg) p.message = msg; /* the form has no file upload: the applicant pastes a resume link here */
    return { payload: p };
  }

  /* ---------- transport ---------- */
  function post(url, payload) {
    var ac = window.AbortController ? new AbortController() : null,
      t = ac && setTimeout(function () { ac.abort(); }, TIMEOUT);
    return fetch(url, {
      method: 'POST',
      mode: 'cors',
      credentials: 'omit',
      signal: ac ? ac.signal : undefined,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    }).then(
      function (r) {
        clearTimeout(t);
        return r
          .json()
          .catch(function () { return {}; })
          .then(function (d) { return { status: r.status, data: d && typeof d === 'object' ? d : {} }; });
      },
      function () {
        clearTimeout(t);
        return { status: 0, data: {} };
      }
    );
  }
  var serverText = function (d) {
    var m = d && (d.message || d.error);
    return typeof m === 'string' ? clean(m, 200) : '';
  };
  function classify(r) {
    var s = r.status;
    if (s >= 200 && s < 300) return result(s, 'ok');
    if (s === 409) return result(s, 'conflict', serverText(r.data));
    if (s === 400 || s === 422) return result(s, 'invalid', serverText(r.data));
    if (s === 401 || s === 403) return result(s, 'auth');
    if (s === 429) return result(s, 'rate', serverText(r.data));
    if (s >= 500) return result(s, 'server');
    return s === 0 ? result(0, 'network') : result(s, 'invalid', serverText(r.data));
  }
  function deliver(url, payload) {
    return post(url, payload)
      .then(function (r) {
        var c = classify(r);
        /* network / 5xx: one immediate retry with the SAME external_id, so the server can never create two records */
        return c.kind === 'network' || c.kind === 'server' ? wait(1500).then(function () { return post(url, payload).then(classify); }) : c;
      })
      .then(function (c) {
        if (c.kind === 'rate')
          setTimeout(function () {
            post(url, payload).then(function (r) { if (classify(r).kind !== 'ok') console.warn('[tasktracker] retry after 429 failed'); });
          }, 60000);
        if (c.kind !== 'ok')
          console.warn('[tasktracker] not delivered: ' + c.kind + ' (HTTP ' + c.status + (c.kind === 'network' ? ', network/CORS' : '') + ')');
        return c;
      });
  }

  function send(path, body) {
    body = body && typeof body === 'object' ? body : {};
    if (clean(body.website, 50)) return Promise.resolve(result(200, 'ok')); /* honeypot: bots get a silent fake success, nothing is sent */
    var rel = PATHS[path];
    if (!BASE || !rel) return Promise.resolve(result(501, 'unsupported'));
    var built = path === 'demos' ? buildDemo(body) : path === 'applications' ? buildApplication(body) : buildLead(body);
    if (built.error) return Promise.resolve(result(422, 'invalid', built.error));
    var id = built.payload.external_id;
    if (inflight[id]) return inflight[id]; /* double click / double submit shares one request */
    var pr = deliver(BASE + '/' + String(rel).replace(/^\/+/, ''), built.payload);
    inflight[id] = pr;
    var done = function () { delete inflight[id]; };
    pr.then(done, done);
    return pr;
  }

  function booked() {
    if (!BASE || !PATHS.booked) return Promise.resolve([]);
    var ac = window.AbortController ? new AbortController() : null,
      t = ac && setTimeout(function () { ac.abort(); }, 8000);
    return fetch(BASE + '/' + String(PATHS.booked).replace(/^\/+/, ''), {
      cache: 'no-store',
      mode: 'cors',
      credentials: 'omit',
      signal: ac ? ac.signal : undefined,
      headers: { Accept: 'application/json' }
    })
      .then(function (r) {
        clearTimeout(t);
        return r.ok ? r.json() : [];
      })
      .then(function (l) {
        return Array.isArray(l)
          ? l.filter(function (x) { return typeof x === 'string' && !isNaN(new Date(x)); })
          : [];
      })
      .catch(function () { clearTimeout(t); return []; });
  }

  window.TT = { send: send, booked: booked, _build: { lead: buildLead, demo: buildDemo, application: buildApplication } };
})();
