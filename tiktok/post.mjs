// Buffer orqali TikTok'ga avtomatik post. Navbat: tiktok/queue.json, bajarilganlar: tiktok/done.json
import fs from 'node:fs';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function gql(query, variables = {}) {
  const r = await fetch('https://api.buffer.com', { method: 'POST', headers: H, body: JSON.stringify({ query, variables }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`GraphQL ${r.status}: ${JSON.stringify(j.errors || j)}`);
  return j.data;
}

const queue = JSON.parse(fs.readFileSync('tiktok/queue.json', 'utf8'));
const doneFile = 'tiktok/done.json';
const done = fs.existsSync(doneFile) ? JSON.parse(fs.readFileSync(doneFile, 'utf8')) : {};
const todo = queue.filter(q => !done[q.key]);
if (!todo.length) { console.log('Navbat bo‘sh'); process.exit(0); }
const KEY = process.env.BUFFER_API_KEY;
if (!KEY) { console.error('BUFFER_API_KEY secret yo‘q'); process.exit(1); }
const H = { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` };

// Lean: org/channels are cached in tiktok/buffer.json (Buffer free = 1000 API requests / 30 days per channel)
const cacheFile = 'tiktok/buffer.json';
let cache = fs.existsSync(cacheFile) ? JSON.parse(fs.readFileSync(cacheFile, 'utf8')) : {};
if (!cache.org || !cache.channels || process.env.REFRESH_CHANNELS) {
  cache.org = (await gql('query { account { organizations { id } } }')).account.organizations[0].id;
  cache.channels = (await gql('query($i: ChannelsInput!) { channels(input: $i) { id name service } }', { i: { organizationId: cache.org } })).channels;
  fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2) + '\n');
}
const org = cache.org, chans = cache.channels;
console.log('Kanallar:', chans.map(c => `${c.service}:${c.name}`).join(', '));
const chanFor = net => chans.find(c => String(c.service).toLowerCase() === net);

let failed = 0;
let nextSlot = 0;
// Bekor qilish: {"key":"x","cancel":"<buffer post id>"}
for (const q of todo.filter(q => q.cancel)) {
  try {
    const r = await gql(`mutation($i: DeletePostInput!) { deletePost(input: $i) { __typename ... on DeletePostSuccess { id } ... on MutationError { message } } }`, { i: { id: q.cancel } });
    console.log('deleted', q.cancel, JSON.stringify(r));
    if (r.deletePost.__typename !== 'DeletePostSuccess') throw new Error(JSON.stringify(r));
    done[q.key] = { deleted: q.cancel, at: new Date().toISOString() };
  } catch (e) { failed++; console.error('XATO cancel', q.key, e.message); }
}
for (const q of todo.filter(q => !q.cancel)) {
  try {
    const net = (q.network || 'tiktok').toLowerCase();
    const ch = chanFor(net);
    if (!ch) throw new Error(`Buffer’da ${net} kanali ulanmagan`);
    console.log(`== ${q.key} -> ${net}`);
    const up = await fetch('https://uploads.buffer.com/uploads/url', {
      method: 'POST', headers: { ...H, Prefer: 'wait=30' },
      body: JSON.stringify({ url: q.video, metadata: { name: q.video.split('/').pop(), organizationId: org } }),
    });
    const uj = await up.json().catch(() => ({}));
    console.log('upload', up.status, JSON.stringify(uj).slice(0, 300));
    if (!up.ok) throw new Error('upload failed');
    const assetId = uj.id || uj.asset?.id || uj.data?.id;
    let status = uj.status || uj.asset?.status;
    for (let i = 0; i < 12 && status && String(status).toLowerCase() !== 'ready'; i++) {
      await sleep(25000);
      const a = await gql(`query($i: AssetsInput!) { assets(input: $i) { edges { node { id ... on VideoAsset { status } } } } }`, { i: { ids: [assetId], organizationId: org } });
      status = a.assets.edges[0]?.node?.status;
      console.log('asset status', status);
    }
    let due = q.due ? new Date(q.due) : null;
    // Backlog (late items): spread them 2 h apart in daytime Dushanbe (09:00-22:00, UTC+5) instead of a burst
    if (!due || due.getTime() <= Date.now() + 120000) {
      let t = Math.max(Date.now() + 10 * 60000, nextSlot);
      const h = new Date(t + 5 * 3600000).getUTCHours();
      if (h >= 22 || h < 9) { const d = new Date(t + 5 * 3600000); if (h >= 22) d.setUTCDate(d.getUTCDate() + 1); d.setUTCHours(9, 0, 0, 0); t = d.getTime() - 5 * 3600000; }
      if (nextSlot === 0 && t <= Date.now() + 15 * 60000) due = null; else due = new Date(t);
      nextSlot = t + 2 * 3600000;
    }
    const future = due && due.getTime() > Date.now() + 120000;
    const input = {
      channelId: ch.id, text: q.caption, schedulingType: 'automatic',
      mode: future ? 'customScheduled' : 'shareNow',
      assets: [{ video: { id: assetId } }],
    };
    if (future) input.dueAt = due.toISOString();
    const meta = { ...(q.meta || {}) };
    if (q.title) meta.title = q.title;
    if (q.ai) meta.isAiGenerated = true;
    if (net === 'youtube') Object.assign(meta, { madeForKids: false, ...meta });
    if (Object.keys(meta).length) input.metadata = { [net]: meta };
    const res = await gql(`mutation($i: CreatePostInput!) { createPost(input: $i) {
      ... on PostActionSuccess { post { id dueAt } } ... on MutationError { message } } }`, { i: input });
    const p = res.createPost;
    if (!p.post) throw new Error('createPost: ' + p.message);
    console.log('OK post', p.post.id, p.post.dueAt);
    done[q.key] = { post: p.post.id, dueAt: p.post.dueAt, at: new Date().toISOString() };
  } catch (e) { failed++; console.error('XATO', q.key, e.message); }
}
fs.writeFileSync(doneFile, JSON.stringify(done, null, 2) + '\n');
if (failed) process.exit(2);
