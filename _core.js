/* Shared logic: website form/chatbot/demo data -> Task Tracker lead API.
   The API key lives ONLY in the server environment (TASKTRACKER_API_KEY), never in the browser. */
const DEFAULT_URL = 'https://tasktracker.softwaresiddhi.com/api/integrations/siddhi/leads';
const SOURCES = { 'contact form': 'lead', 'chatbot': 'lead', 'schedule demo': 'demo' };

const clean = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, n);
const rid = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);

function build(b) {
  b = b && typeof b === 'object' ? b : {};
  const source = clean(b.source, 30).toLowerCase();
  const type = SOURCES[source];
  if (!type) return { error: 'Invalid request' };
  const name = clean(b.name, 80), phone = clean(b.phone, 20), email = clean(b.email, 120);
  if (!name && !phone && !email) return { error: 'Please enter your name and phone' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email' };
  const p = { external_id: (type === 'demo' ? 'D-' : 'L-') + rid(), type, source, created_at: new Date().toISOString() };
  if (name) p.name = name; if (phone) p.phone = phone; if (email) p.email = email;
  const service = clean(b.service, 140), message = clean(b.message, 2000);
  if (service) p.service = service;
  if (message) p.message = message;
  if (source === 'contact form') { const budget = clean(b.budget, 60); if (budget) p.budget = budget; }
  if (type === 'demo') {
    const s = new Date(b.slot);
    if (isNaN(s) || s.getTime() < Date.now() - 36e5 || s.getTime() > Date.now() + 400 * 864e5) return { error: 'Please pick a valid time' };
    let e = new Date(b.slot_end);
    if (isNaN(e) || e <= s || e - s > 8 * 36e5) e = new Date(s.getTime() + 30 * 6e4);
    p.meeting_start = s.toISOString(); p.meeting_end = e.toISOString();
    const tz = clean(b.customer_timezone, 60);
    if (tz) p.customer_timezone = tz;
  }
  return { payload: p };
}

/* returns { status, json } for the browser */
async function handle(body, env) {
  env = env || process.env;
  if (body && clean(body.website, 50)) return { status: 200, json: { ok: true } }; // honeypot: pretend success to bots
  const key = env.TASKTRACKER_API_KEY;
  if (!key) { console.error('[lead] TASKTRACKER_API_KEY is not set'); return { status: 500, json: { error: 'Server is not configured' } }; }
  const built = build(body);
  if (built.error) return { status: 400, json: { error: built.error } };
  const url = env.TASKTRACKER_URL || DEFAULT_URL;
  let last;
  for (let i = 0; i < 2; i++) { // retry once on network/5xx; same external_id so no duplicate is created
    try {
      const ac = new AbortController(), t = setTimeout(() => ac.abort(), 10000);
      const r = await fetch(url, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-API-Key': key }, body: JSON.stringify(built.payload) });
      clearTimeout(t);
      if (r.status === 200 || r.status === 201) return { status: 200, json: { ok: true } };
      let txt = ''; try { txt = await r.text(); } catch (e) {}
      console.error('[lead] tracker status', r.status, txt.slice(0, 300));
      if (r.status === 400) return { status: 400, json: { error: 'Please check your details' } };
      if (r.status === 429) return { status: 429, json: { error: 'Too many requests' } };
      last = r.status;
      if (r.status < 500) break; // 401 etc: retry is pointless
    } catch (e) { console.error('[lead] network error', e && e.message); last = 0; }
  }
  return { status: 502, json: { error: 'Could not send' } };
}
module.exports = { handle, build };
