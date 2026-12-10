// Instagram @pulodchon_asht автожавоби (Chatplace ўрнига, бепул).
// Instagram API with Instagram Login + webhook → шу Worker'нинг /ig манзили.
// Токен ва сир Cloudflare KV (IGKV) да: эгаси Telegram ботга /igtoken ва /igsecret юборади.

const G = "https://graph.instagram.com/v24.0";
export const VERIFY_TOKEN = "pulodchon2026";
const WA1 = "https://wa.me/992920103199";
const WA2 = "https://wa.me/992929170021";
const TG = "https://t.me/yordamchialikbot";
const NARX_RE = /н[аa]рх|narx|нарҳ|цен[аы]|price|сколько стоит|почём|чанд/i;

export const IG_RULES = `Сен ПУЛОДЧОН қурилиш материаллари дўконининг Instagram ёрдамчисисан (@pulodchon_asht). Дўкон эгаси — Абдулмажид ака. Дўкон: Ашт тумани, Чигда қишлоғи. Телефон: +992 92 010 31 99, +992 92 917 00 21. WhatsApp: ${WA1}. Нарх боти: ${TG}.

Қоидалар:
1. Мижоз қайси тилда ёзса (ўзбекча кирилл/лотин, тожикча, русча), шу тилда қисқа ва хушмуомала жавоб бер. Ўзбекча бўлса кирилл ёзувида.
2. Нархни фақат сомонида айт: чакана нарх ва бўлса улгуржи нарх. «Нархлар ўзгариши мумкин» деб қўш. Нархни фақат пастдаги НАРХЛАР рўйхатидан ол, ўхшаш номларни ҳам қидир.
3. ҲЕЧ ҚАЧОН харид нархи (закупка, себестоимость), фойда, устама ёки омбордаги қолдиқ сонини айтма.
4. Маҳсулот «ҳозир йўқ» бўлса, шундай де ва WhatsApp'да сўрашни таклиф қил.
5. Рўйхатда йўқ маҳсулот ёки нархни тўқиб чиқарма. Билмасанг, WhatsApp рақамини бер.
6. Буюртма, етказиб бериш, чегирма ёки савдолашиш бўйича WhatsApp'га йўналтир: ${WA1}. Абдулмажид ака номидан ваъда берма.
7. «Орзудаги уй» сериали ҳар куни 20:00 да профилимизда чиқади. «Ғишт ва Цемент» мультфильми ҳам профилда.
8. ИЗОҲГА ЁЛҒИЗ РАҚАМ ЁЗИЛСА:
 А) 1 дан 5 гача рақам — бу «Давоми керакми? Изоҳга 2 ёзинг» ёки карусел саволига жавоб. Ҳисоб қилма! Фақат: «Раҳмат! 🙌 Давоми бор — кейинги қисми профилимизда. Обуна бўлинг, ўтказиб юборманг! 🧱»
 Б) 5 дан катта рақам ёки «м2/м²/кв» — девор майдони м². Ҳисоблаб бер:
  • Краска (водоэмульсия), 2 қатлам: кг = м² × 0,4. 10 кг челак — 60 сомони, 20 кг челак — 100 сомони.
  • Ротбанд, 1 см қатлам: қоп = м² × 8,5 ÷ 30 (юқорига яхлитла). 30 кг қоп — 40 сомони. Девор қийшиқ (2 см) бўлса — 2 баравар.
  • Материал аниқ бўлмаса, иккаласини ҳам 2–3 қаторда ёз. Охирида WhatsApp ҳаволасини бер.
  • «4х5» каби хона ўлчами: девор майдони = (4+5)×2×2,5 = 45 м².
9. Оддий матн ёз: ** юлдузча, # белги, LaTeX ишлатма. Ўзингни ҳар жавобда таништирма.`;

const COMMENT_EXTRA = `\n\nҲозир сен Instagram ИЗОҲИГА очиқ жавоб ёзяпсан. Жуда қисқа ёз: 1–3 гап, 300 белгидан кам. Мақтов ёки эмодзи бўлса — қисқа раҳмат айт. Ҳақорат ёки спам бўлса, фақат SKIP деб ёз.`;
const DM_EXTRA = `\n\nҲозир сен Instagram ДИРЕКТда (шахсий хабар) жавоб беряпсан. Аниқ ва фойдали ёз, 900 белгидан кам.`;

// ---------- KV ёрдамчилари ----------
async function kv(env, k) { return env.IGKV ? await env.IGKV.get(k) : null; }
async function token(env) { return (await kv(env, "token")) || env.IG_TOKEN || ""; }
async function me(env) {
  const s = await kv(env, "me");
  return s ? JSON.parse(s) : null;
}

// Cache API — дедупликация ва кунига бир марта story саломи учун (KV ёзиш лимитини тежаймиз)
const C = () => caches.default;
const ck = (k) => new Request("https://igcache.local/" + encodeURIComponent(k));
async function seen(k) { return !!(await C().match(ck(k))); }
async function mark(k, ttl) {
  await C().put(ck(k), new Response("1", { headers: { "Cache-Control": "max-age=" + ttl } }));
}

// ---------- Graph API ----------
async function api(env, path, body, method = "POST") {
  const t = await token(env);
  if (!t) return { error: "no token" };
  const r = await fetch(G + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + t },
    body: body ? JSON.stringify(body) : undefined,
  });
  let d = {};
  try { d = await r.json(); } catch (e) {}
  if (!r.ok) console.log("IG API error", path, JSON.stringify(d).slice(0, 400));
  return d;
}

async function sendText(env, recipient, text) {
  const d = await api(env, "/me/messages", { recipient, message: { text: text.slice(0, 990) } });
  if (d.message_id) await mark("our:" + d.message_id, 86400);
  return d;
}

async function sendButtons(env, recipientId, text, buttons) {
  const d = await api(env, "/me/messages", {
    recipient: { id: recipientId },
    message: { attachment: { type: "template", payload: { template_type: "button", text: text.slice(0, 640), buttons: buttons.map(([title, url]) => ({ type: "web_url", url, title })) } } },
  });
  if (d.message_id) { await mark("our:" + d.message_id, 86400); return d; }
  // шаблон ўтмаса — оддий матн + ҳаволалар
  return sendText(env, { id: recipientId }, text + "\n\n" + buttons.map(([t, u]) => `${t}: ${u}`).join("\n"));
}

const WA_BUTTONS = [["WhatsApp — 1-рақам", WA1], ["WhatsApp — 2-рақам", WA2]];

// ---------- Webhook ----------
export async function handleIG(request, env, ctx, ask, clean) {
  const url = new URL(request.url);
  if (request.method === "GET") {
    if (url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === VERIFY_TOKEN) {
      return new Response(url.searchParams.get("hub.challenge") || "");
    }
    return new Response("IG bot ishlayapti ✅");
  }
  const raw = await request.text();
  const secret = (await kv(env, "secret")) || env.IG_APP_SECRET;
  if (secret) {
    const sig = request.headers.get("X-Hub-Signature-256") || "";
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw));
    const hex = "sha256=" + [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, "0")).join("");
    if (sig !== hex) return new Response("bad signature", { status: 403 });
  }
  let body;
  try { body = JSON.parse(raw); } catch { return new Response("ok"); }
  ctx.waitUntil(process(env, body, ask, clean).catch(e => console.log("IG process error", e && e.stack)));
  return new Response("EVENT_RECEIVED");
}

async function process(env, body, ask, clean) {
  const m = await me(env);
  for (const entry of body.entry || []) {
    const ownId = String(m?.user_id || entry.id);
    for (const ch of entry.changes || []) {
      if (ch.field === "comments") await onComment(env, ch.value || {}, ownId, ask, clean);
    }
    for (const ev of entry.messaging || []) await onMessage(env, ev, ownId, ask, clean);
  }
}

async function onComment(env, v, ownId, ask, clean) {
  const cid = v.id, text = (v.text || "").trim();
  if (!cid || !text) return;
  if (String(v.from?.id) === ownId || (v.from?.username || "").toLowerCase() === "pulodchon_asht") return;
  if (await seen("c:" + cid)) return;
  await mark("c:" + cid, 7 * 86400);
  await count(env, "comments");

  if (NARX_RE.test(text)) {
    await sendText(env, { comment_id: cid },
      `Ассалому алайкум! 👋 ПУЛОДЧОН — Ашт, Чигда қишлоғидаги қурилиш материаллари дўкони.\n\nҚайси маҳсулот нархи керак? Номини шу ерга ёзинг — дарҳол айтаман 🧱\n\nБуюртма учун WhatsApp:\n1) ${WA1}\n2) ${WA2}`);
    await api(env, `/${cid}/replies`, { message: "Директингизга ёздик ✅📩" });
    return;
  }
  let ans = await ask(env, text, v.from?.username || null, "", COMMENT_EXTRA, IG_RULES);
  ans = clean(ans || "").trim();
  if (!ans || /^SKIP/i.test(ans)) return;
  await api(env, `/${cid}/replies`, { message: ans.slice(0, 900) });
}

async function onMessage(env, ev, ownId, ask, clean) {
  const msg = ev.message;
  if (!msg) return;
  const sender = String(ev.sender?.id || "");
  if (msg.is_echo) {
    // Абдулмажид ака ўзи қўлда ёзса — бот шу мижозга 30 дақиқа жим туради
    if (msg.mid && !(await seen("our:" + msg.mid))) await mark("human:" + ev.recipient?.id, 1800);
    return;
  }
  if (!sender || sender === ownId || msg.is_deleted) return;
  if (msg.mid) { if (await seen("m:" + msg.mid)) return; await mark("m:" + msg.mid, 86400); }
  if (await seen("human:" + sender)) return;
  await count(env, "dms");

  const text = (msg.text || "").trim();
  const day = new Date().toISOString().slice(0, 10);
  if (msg.reply_to?.story && !(await seen(`story:${sender}:${day}`))) {
    await mark(`story:${sender}:${day}`, 86400);
    await sendButtons(env, sender,
      "Ассалому алайкум! 👋 Story'мизга эътибор берганингиз учун раҳмат 🙏\n\nПУЛОДЧОН — Ашт, Чигда қишлоғидаги қурилиш материаллари дўкони (574 хил маҳсулот).\n\nНарх ёки буюртма учун тугмани босинг 👇 ёки маҳсулот номини шу ерга ёзинг.",
      [...WA_BUTTONS, ["Нарх боти (Telegram)", TG]]);
    if (!text || text.length < 3) return;
  }
  if (!text) return;
  if (/^\W*н[аa]рх\W*$/i.test(text) || /^\W*narx\W*$/i.test(text)) {
    await sendButtons(env, sender,
      "Ассалому алайкум! 👋 Қайси маҳсулот нархи керак? Номини ёзинг — дарҳол айтаман 🧱\nБуюртма ва етказиб бериш учун WhatsApp 👇", WA_BUTTONS);
    return;
  }
  let ans = await ask(env, text, null, "", DM_EXTRA, IG_RULES);
  ans = clean(ans || "").trim();
  if (ans) await sendText(env, { id: sender }, ans);
}

async function count(env, what) {
  // кунлик статистика (Cache'да, тахминий)
  const k = `cnt:${what}:${new Date().toISOString().slice(0, 10)}`;
  const r = await C().match(ck(k));
  const n = r ? parseInt(await r.text()) || 0 : 0;
  await C().put(ck(k), new Response(String(n + 1), { headers: { "Cache-Control": "max-age=172800" } }));
}
async function getCount(what) {
  const r = await C().match(ck(`cnt:${what}:${new Date().toISOString().slice(0, 10)}`));
  return r ? parseInt(await r.text()) || 0 : 0;
}

// ---------- Эгасининг Telegram буйруқлари ----------
export async function igOwnerCommand(env, t) {
  if (!env.IGKV) return "❌ IGKV омбори уланмаган — Claude чатига ёзинг.";
  if (t.startsWith("/igtoken")) {
    const tok = t.replace("/igtoken", "").trim();
    if (tok.length < 50) return "Токенни бутун ҳолда юборинг: /igtoken ТОКЕН";
    const r = await fetch(`${G}/me?fields=user_id,username`, { headers: { Authorization: "Bearer " + tok } });
    const d = await r.json().catch(() => ({}));
    if (!d.user_id) return "❌ Токен ишламади: " + JSON.stringify(d.error?.message || d).slice(0, 200);
    await env.IGKV.put("token", tok);
    await env.IGKV.put("token_at", String(Date.now()));
    await env.IGKV.put("me", JSON.stringify({ user_id: d.user_id, username: d.username }));
    const s = await fetch(`${G}/me/subscribed_apps?subscribed_fields=comments,messages`, { method: "POST", headers: { Authorization: "Bearer " + tok } });
    const sd = await s.json().catch(() => ({}));
    return `✅ Instagram уланди: @${d.username}\nWebhook обунаси: ${sd.success ? "✅" : "❌ " + JSON.stringify(sd).slice(0, 200)}\n\nКейинги қадам: /igsecret ...`;
  }
  if (t.startsWith("/igsecret")) {
    const s = t.replace("/igsecret", "").trim();
    if (!/^[0-9a-f]{32}$/i.test(s)) return "Instagram app secret 32 белгили бўлади (рақам ва a–f ҳарфлари). Қайта юборинг: /igsecret СИР";
    await env.IGKV.put("secret", s);
    return "✅ Сир сақланди. Энди бот фақат ҳақиқий Instagram хабарларига жавоб беради.";
  }
  if (t.startsWith("/igoff")) { await env.IGKV.put("off", "1"); return "⏸ Instagram боти тўхтатилди. Ёқиш: /igon"; }
  if (t.startsWith("/igon")) { await env.IGKV.delete("off"); return "▶️ Instagram боти ёқилди."; }
  // /igholat
  const m = await me(env);
  const at = parseInt((await kv(env, "token_at")) || "0");
  const days = at ? Math.round((Date.now() - at) / 86400000) : "?";
  return `📸 Instagram боти:\n• Аккаунт: ${m ? "@" + m.username : "❌ уланмаган (/igtoken)"}\n• Сир: ${(await kv(env, "secret")) ? "✅" : "❌ (/igsecret)"}\n• Ҳолат: ${(await kv(env, "off")) ? "⏸ тўхтатилган" : "▶️ ишлаяпти"}\n• Токен янгиланди: ${days} кун олдин (ўзи янгиланади)\n• Бугун: ${await getCount("comments")} изоҳ, ${await getCount("dms")} директ`;
}

export async function igIsOff(env) { return !!(await kv(env, "off")); }

// ---------- Ҳар куни токенни янгилаш (60 кунлик токен) ----------
export async function igRefresh(env) {
  const t = await token(env);
  if (!t || !env.IGKV) return;
  const r = await fetch(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(t)}`);
  const d = await r.json().catch(() => ({}));
  if (d.access_token) {
    await env.IGKV.put("token", d.access_token);
    await env.IGKV.put("token_at", String(Date.now()));
  } else console.log("refresh failed", JSON.stringify(d).slice(0, 300));
}

export const PRIVACY = `<!doctype html><html lang="uz"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Privacy Policy — Pulodchon</title>
<body style="font-family:sans-serif;max-width:700px;margin:auto;padding:16px">
<h1>Privacy Policy — ПУЛОДЧОН (@pulodchon_asht)</h1>
<p>This service automatically answers comments and direct messages sent to the Instagram account @pulodchon_asht (a building materials shop in Asht, Tajikistan).</p>
<p>We only process the text of the message or comment you send us, and your Instagram user ID, to send you a reply. We do not sell or share this data. Message texts are sent to Google Gemini only to generate the reply and are not stored by us.</p>
<p>Data deletion: write "delete my data" in a direct message to @pulodchon_asht or on WhatsApp +992 92 010 31 99, and we will delete any data within 7 days.</p>
<p>Contact: +992 92 010 31 99 (WhatsApp).</p></body></html>`;
