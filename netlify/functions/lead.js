/* Netlify function  ->  POST /api/lead (see netlify.toml)   (set env TASKTRACKER_API_KEY in Netlify site settings) */
const { handle } = require('../../api/_core');
exports.handler = async (event) => {
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: '{"error":"POST only"}' };
  let b = {}; try { b = JSON.parse(event.body || '{}'); } catch (e) {}
  const r = await handle(b);
  return { statusCode: r.status, headers: h, body: JSON.stringify(r.json) };
};
