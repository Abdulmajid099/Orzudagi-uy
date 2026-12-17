// Lean status: only asks Buffer about posts that are due and not yet final; keeps old results.
// Buffer free = 1000 API requests / 30 days per channel, so every call counts.
import fs from 'node:fs';
const KEY = process.env.BUFFER_API_KEY; if (!KEY) process.exit(0);
const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` };
const gql = async (query, variables = {}) => (await fetch('https://api.buffer.com', { method: 'POST', headers: H, body: JSON.stringify({ query, variables }) })).json();
const file = 'tiktok/status.json';
const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
const out = {};
for (const [k, v] of Object.entries(old)) if (!k.startsWith('_') && v && !Array.isArray(v) && v.status) out[k] = v;
const done = JSON.parse(fs.readFileSync('tiktok/done.json', 'utf8'));
const now = Date.now();
let calls = 0;
for (const [k, v] of Object.entries(done)) {
  if (!v.post) continue;
  const prev = out[k];
  if (prev && ['sent', 'error', 'deleted'].includes(prev.status)) continue;   // final
  const due = new Date(prev?.dueAt || v.dueAt).getTime();
  if (prev && due > now) continue;                                            // not due yet, already known
  if (now - due > 3 * 864e5) continue;                                        // too old, skip
  if (calls >= 8) break;
  calls++;
  const r = await gql('query($i: PostInput!) { post(input: $i) { id status dueAt sentAt externalLink error { message } } }', { i: { id: v.post } });
  if (r.errors?.some(e => e.extensions?.code === 'RATE_LIMIT_EXCEEDED')) { out._rateLimited = new Date().toISOString(); break; }
  if (r.data?.post) out[k] = r.data.post;
}
out._calls = calls;
fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
console.log('status calls:', calls);
