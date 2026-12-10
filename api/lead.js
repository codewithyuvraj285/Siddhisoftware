/* Vercel serverless function  ->  /api/lead   (set env TASKTRACKER_API_KEY in Vercel project settings, then redeploy) */
const { handle, diag } = require('./_core');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('Content-Type', 'application/json');
  try {
    if (req.method === 'GET') return res.end(JSON.stringify(diag()));
    if (req.method !== 'POST') { res.statusCode = 405; return res.end(JSON.stringify({ error: 'POST only' })); }
    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    const r = await handle(b);
    res.statusCode = r.status; res.end(JSON.stringify(r.json));
  } catch (e) { console.error('[lead] crash', e && e.stack); res.statusCode = 500; res.end(JSON.stringify({ error: 'Function crashed', detail: String(e && e.message).slice(0, 200) })); }
};
