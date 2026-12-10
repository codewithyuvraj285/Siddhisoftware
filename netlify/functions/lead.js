/* Netlify function  ->  /api/lead (see netlify.toml)   (set env TASKTRACKER_API_KEY in Netlify > Environment variables, scope Functions, then redeploy) */
const { handle, diag } = require('../../api/_core');
exports.handler = async (event) => {
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
  try {
    if (event.httpMethod === 'GET') return { statusCode: 200, headers: h, body: JSON.stringify(diag()) };
    if (event.httpMethod !== 'POST') return { statusCode: 405, headers: h, body: '{"error":"POST only"}' };
    let raw = event.body || '{}'; if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
    let b = {}; try { b = JSON.parse(raw); } catch (e) {}
    const r = await handle(b);
    return { statusCode: r.status, headers: h, body: JSON.stringify(r.json) };
  } catch (e) {
    console.error('[lead] crash', e && e.stack);
    return { statusCode: 500, headers: h, body: JSON.stringify({ error: 'Function crashed', detail: String(e && e.message).slice(0, 200) }) };
  }
};
