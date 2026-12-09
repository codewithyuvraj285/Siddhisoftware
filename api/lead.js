/* Vercel serverless function  ->  POST /api/lead   (set env TASKTRACKER_API_KEY in Vercel project settings) */
const { handle } = require('./_core');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.statusCode = 405; return res.end(JSON.stringify({ error: 'POST only' })); }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  const r = await handle(b);
  res.statusCode = r.status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(r.json));
};
