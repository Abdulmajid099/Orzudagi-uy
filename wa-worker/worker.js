// wapost — WhatsApp каналга автомат пост (Cloudflare Worker, бепул)
// Ҳар 5 дақиқада navbat (queue.json) ни ўқийди ва вақти келган видеони Whapi орқали каналга юборади.
// Видео каналга + WhatsApp статусга ҳам чиқади.
// Керакли созламалар: Secret WHAPI_TOKEN, Cron Trigger "*/5 * * * *", KV namespace binding WA.

const INVITE = "0029Vb6MO956rsQytbEquS33";      // whatsapp.com/channel/<INVITE>
// Ҳар бир тред ўз branch'ида wa/queue.json ёзади; ҳаммаси ўқилади.
const BRANCHES = ["main", "claude/project-thread-hu5u0f", "claude/project-thread-85yp7a", "claude/project-thread-m5a8ek",
  "claude/project-thread-oq6ou7", "claude/project-thread-uft7es", "claude/project-thread-j86ela"];
const RAW = "https://raw.githubusercontent.com/abdulmajid099/orzudagi-uy/";
const API = "https://gate.whapi.cloud";
let channelId = null;

async function wa(env, path, body) {
  const r = await fetch(API + path, {
    method: body ? "POST" : "GET",
    headers: { authorization: "Bearer " + env.WHAPI_TOKEN, accept: "application/json", "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const t = await r.text();
  try { return { status: r.status, data: JSON.parse(t) }; } catch { return { status: r.status, data: t }; }
}

async function getChannel(env) {
  if (channelId) return channelId;
  const r = await wa(env, "/newsletters?count=100");
  const list = r.data?.newsletters || r.data || [];
  const hit = (Array.isArray(list) ? list : []).find(n => JSON.stringify(n).includes(INVITE))
    || (Array.isArray(list) ? list : []).find(n => /owner|admin/i.test(n.role || ""));
  if (hit) channelId = hit.id;
  return channelId;
}

async function post(env, item) {
  const to = item.to || await getChannel(env);
  if (!to) return { error: "channel not found" };
  const out = [];
  if (item.video) out.push(await wa(env, "/messages/video", { to, media: item.video, caption: item.caption || "" }));
  const imgs = item.images || (item.image ? [item.image] : []);
  for (let i = 0; i < imgs.length; i++) {
    out.push(await wa(env, "/messages/image", { to, media: imgs[i], caption: i === 0 && !item.video ? (item.caption || "") : "" }));
  }
  // WhatsApp Статус (история): янги видеолар учун, "story": false бўлса юборилмайди
  if (item.video && item.story !== false) {
    out.push(await wa(env, "/stories/send/media", { media: item.video, caption: item.story_caption || (item.caption || "").split("\n")[0] }));
  }
  if (!item.video && !imgs.length && item.text) out.push(await wa(env, "/messages/text", { to, body: item.text }));
  return out;
}

async function queue() {
  const all = [];
  // Янги тредлар branch'лари ҳам автомат топилади (GitHub API, 1 соат кеш)
  const list = new Set(BRANCHES);
  try {
    const r = await fetch("https://api.github.com/repos/abdulmajid099/orzudagi-uy/branches?per_page=100",
      { headers: { "user-agent": "wapost" }, cf: { cacheTtl: 3600, cacheEverything: true } });
    if (r.ok) for (const b of await r.json()) list.add(b.name);
  } catch (e) {}
  await Promise.all([...list].map(async b => {
    try {
      const r = await fetch(RAW + b + "/wa/queue.json?t=" + Date.now(), { cf: { cacheTtl: 0 } });
      if (r.ok) { const j = await r.json(); if (Array.isArray(j)) all.push(...j); }
    } catch (e) {}
  }));
  const seen = new Set();   // бир хил id икки марта юборилмасин
  return all.filter(x => x && x.id && !seen.has(x.id) && seen.add(x.id));
}

// Навбатдан вақти келган постларни юбориш.
// KV (WA) уланган бўлса: охирги 12 соатда вақти келган, ҳали юборилмаган ҳамма постлар юборилади (кечикса ҳам).
// KV бўлмаса: фақат охирги 5 дақиқадагилар.
async function runDue(env, now) {
  const done = [];
  if (env.WA) await env.WA.put("last_run", new Date(now).toISOString());
  for (const item of await queue()) {
    const t = Date.parse(item.at);
    if (env.WA) {
      if (t > now || t < now - 12 * 3600 * 1000) continue;
      if (await env.WA.get("sent:" + item.id)) continue;
      await env.WA.put("sent:" + item.id, new Date(now).toISOString());
    } else if (!(t > now - 5 * 60 * 1000 && t <= now)) continue;
    done.push({ id: item.id, result: await post(env, item) });
  }
  return done;
}

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(runDue(env, event.scheduledTime));
  },
  async fetch(request, env) {
    const u = new URL(request.url);
    // Калит = WHAPI_TOKEN'нинг SHA-256 хешидан 14 белги (кодда сир сақланмайди)
    const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(env.WHAPI_TOKEN || "")))]
      .map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 14);
    if (!env.WHAPI_TOKEN || u.searchParams.get("key") !== h) return new Response("wapost ishlayapti ✅");
    if (u.searchParams.has("test")) {
      const ch = await getChannel(env);
      const list = await wa(env, "/newsletters?count=100");
      const sent = ch ? await wa(env, "/messages/text", { to: ch, body: "✅ Синов: «Орзудаги уй» видеолари энди шу каналга автомат чиқади." }) : null;
      return Response.json({ channel: ch, sent, newsletters: list });
    }
    if (u.searchParams.has("story")) {   // ?story=<id> — фақат статус (синов)
      const item = (await queue()).find(x => x.id === u.searchParams.get("story"));
      return Response.json(item?.video ? await wa(env, "/stories/send/media", { media: item.video, caption: (item.caption || "").split("\n")[0] }) : { error: "id not found" });
    }
    if (u.searchParams.has("status")) {   // ?status — таймер ишлаяптими?
      return Response.json({ kv: !!env.WA, token: !!env.WHAPI_TOKEN, last_run: env.WA ? await env.WA.get("last_run") : "KV yo'q",
        now: new Date().toISOString(), queue: (await queue()).map(x => x.id + " " + x.at) });
    }
    if (u.searchParams.has("tick")) return Response.json(await runDue(env, Date.now()));   // таймерни қўлда юргизиш
    if (u.searchParams.has("queue")) return Response.json(await queue());
    if (u.searchParams.has("now")) {   // ?now=<id> — навбатдаги битта постни ҳозир юбориш
      const item = (await queue()).find(x => x.id === u.searchParams.get("now"));
      return Response.json(item ? await post(env, item) : { error: "id not found" });
    }
    return new Response("ok");
  },
};
