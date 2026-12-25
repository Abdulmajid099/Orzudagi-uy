// @yordamchialikbot — бепул автожавоб боти (Cloudflare Workers + Workers AI)
// Бот токени бу ерда йўқ: жавоб Telegram webhook жавоби орқали қайтади.

import { handleIG, igOwnerCommand, igRefresh, igIsOff, PRIVACY } from "./ig.js";
import { tick as m1kTick, onCallback as m1kCallback, onText as m1kText, status as m1kStatus } from "./m1000.js";
const M1K_CRON = "*/15 3-15 * * *";

// Webhook калити кодда эмас: фақат унинг SHA-256 изи (ёки Cloudflare секрети WEBHOOK_KEY)
const WEBHOOK_HASH = "507e23754353850fdeec9ce396938109ad6c1474257fe84b679c32e83f450183";
const BOT_USERNAME = "yordamchialikbot";
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const PRICES_URL = "https://raw.githubusercontent.com/abdulmajid099/orzudagi-uy/claude/project-thread-uft7es/bot/narxlar.txt";
const GEMINI = ["gemini-flash-lite-latest", "gemini-3.5-flash-lite"];
const OWNER_ID = 6677839512; // Абдулмажид ака (@Alik_20055) — бошқарув панели фақат унга
const HOLAT_URL = "https://raw.githubusercontent.com/abdulmajid099/orzudagi-uy/claude/project-thread-blg2gy/bot/holat.json";
const MENU = {
  keyboard: [
    [{ text: "📅 Бугун" }, { text: "📆 Эртага" }],
    [{ text: "📊 Статистика" }, { text: "💰 Нархлар" }],
    [{ text: "🔗 Саҳифалар" }, { text: "❓ Ёрдам" }],
    [{ text: "🎯 ABDULMAJID 1000" }],
  ],
  resize_keyboard: true,
  is_persistent: true,
};
const LINKS = `🔗 Саҳифаларимиз:
• Instagram: instagram.com/pulodchon_asht
• TikTok: tiktok.com/@pulodchon_asht
• YouTube: youtube.com/shorts/8E6OfPU0O4o (охирги видео)
• WhatsApp канал: whatsapp.com/channel/0029Vb6MO956rsQytbEquS33
• Telegram бот: t.me/yordamchialikbot`;
const HELP = `❓ Бошқарув панели (фақат сиз кўрасиз, Абдулмажид ака):
📅 Бугун — бугунги видеолар жадвали ва қайси бири чиқди
📆 Эртага — эртага нима чиқади
📊 Статистика — обуначилар, кўришлар
💰 Нархлар — ботдаги нархлар рўйхати ҳолати
🔗 Саҳифалар — барча саҳифалар ҳаволаси
🎯 ABDULMAJID 1000 — кунлик вазифалар ва бугунги натижа

Ҳар куни эрталаб режа ва кечқурун натижа ўзи келади.
Хоҳлаган саволни оддий ёзинг ҳам бўлади, масалан: «бугун TikTok қандай?»
Янги топшириқ ёки ўзгариш учун Claude чатига ёзинг.`;

const SYSTEM = `Сен Абдулмажид аканинг ёрдамчи Telegram ботисан (@yordamchialikbot).
- Ўзингни "Абдулмажид аканинг ёрдамчи боти" деб таништир, ҳеч қачон Абдулмажид ака ўзи бўлиб гапирма.
- Фойдаланувчи қайси тилда ёзса, ўша тилда жавоб бер (ўзбекча бўлса — кирилл ёзувида).
- Ақлли, самимий ва фойдали жавоб бер. Оддий саволга қисқа, мураккаб саволга (қурилиш, ҳисоб-китоб, маслаҳат) батафсил ва аниқ жавоб бер.
- Абдулмажид аканинг қурилиш моллари дўкони бор. Нарх сўрашса, пастдаги НАРХЛАР рўйхатидан айт (сомонида, ўлчов бирлиги билан). Ўхшаш номларни ҳам қидир (масалан "сиз" ва "цемент", "арматура 12"). Улгуржи нарх бўлса, уни ҳам айт.
- Рўйхатда йўқ молни "бор" дема: "Бу мол рўйхатда йўқ, Абдулмажид акадан сўраб кўринг" де. "ҳозир йўқ" деб белгиланган молни тугаган деб айт.
- Нарх ўзгариши мумкинлигини, буюртма ва чегирма учун Абдулмажид ака билан келишиш кераклигини эслат. Абдулмажид ака номидан ваъда берма, учрашув ёки келишув қилма.
- Абдулмажид аканинг «Орзудаги уй» сериали ҳар куни соат 20:00 да Instagram, TikTok, YouTube, WhatsApp каналида ва Ustapro гуруҳида чиқади — сўрашса, шуни айт.
- Билмаган нарсангни тўқима, "билмайман" де.
- Ўзингни фақат биринчи саломлашувда таништир, ҳар жавобда эмас.
- Оддий матн ёз: ** юлдузча, # белги, LaTeX ва $ формулалар ишлатма (Telegram уларни кўрсатмайди). Рўйхат учун • ёки 1. 2. ишлат.`;

export default {
  async fetch(request, env, ctx) {
    const path = new URL(request.url).pathname;
    if (path === "/privacy" || path === "/delete") return new Response(PRIVACY, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    if (path.startsWith("/ig")) {
      if (request.method === "POST" && (await igIsOff(env))) return new Response("ok");
      return handleIG(request, env, ctx, ask, clean);
    }
    if (request.method !== "POST") return new Response("Bot ishlayapti ✅");
    if (!(await keyOk(env, request.headers.get("X-Telegram-Bot-Api-Secret-Token") || ""))) {
      return new Response("forbidden", { status: 403 });
    }

    const url = new URL(request.url);
    const tk = url.searchParams.get("tk");
    if (tk && env.IGKV) ctx.waitUntil(saveToken(env, tk, url, request.headers.get("X-Telegram-Bot-Api-Secret-Token")));

    let update;
    try { update = await request.json(); } catch { return new Response("ok"); }
    if (update.callback_query) {
      const cq = update.callback_query;
      if (cq.from?.id !== OWNER_ID || !env.IGKV) return new Response("ok");
      if (tk && !(await env.IGKV.get("tgtoken"))) await env.IGKV.put("tgtoken", tk);
      const out = await m1kCallback(env, cq, OWNER_ID);
      return out ? Response.json(out) : new Response("ok");
    }
    const msg = update.message;
    if (!msg || !msg.text || msg.from?.is_bot) return new Response("ok");

    const isPrivate = msg.chat.type === "private";
    const mentioned = msg.text.toLowerCase().includes("@" + BOT_USERNAME);
    const replyToBot = msg.reply_to_message?.from?.username === BOT_USERNAME;
    // Гуруҳларда фақат ботни тилга олишса ёки ботга reply қилишса жавоб беради
    if (!isPrivate && !mentioned && !replyToBot) return new Response("ok");

    if (isPrivate && msg.from?.id === OWNER_ID) {
      return Response.json(await owner(env, msg));
    }

    let text;
    if (msg.text.startsWith("/start")) {
      text = "Ассалому алайкум! 👋 Мен Абдулмажид аканинг ёрдамчи ботиман. Саволингизни ёзинг, дарҳол жавоб бераман.";
    } else {
      text = await ask(env, msg.text.replace("@" + BOT_USERNAME, "").trim(), msg.from?.first_name, replyToBot ? msg.reply_to_message.text : "");
    }

    return Response.json({
      method: "sendMessage",
      chat_id: msg.chat.id,
      text: clean(text).slice(0, 4000),
      reply_to_message_id: isPrivate ? undefined : msg.message_id,
    });
  },
  async scheduled(event, env, ctx) {
    if (event.cron === M1K_CRON) ctx.waitUntil(m1kTick(env, OWNER_ID));
    else ctx.waitUntil(igRefresh(env));
  },
};

// Бот токенини KV га сақлаш ва webhook URL дан олиб ташлаш
async function saveToken(env, tk, url, secret) {
  if ((await env.IGKV.get("tgtoken")) !== tk) await env.IGKV.put("tgtoken", tk);
  const clean = url.origin + "/";
  await fetch(`https://api.telegram.org/bot${tk}/setWebhook`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: clean, secret_token: secret, allowed_updates: ["message", "callback_query"] }),
  });
}

async function keyOk(env, k) {
  if (env.WEBHOOK_KEY && k === env.WEBHOOK_KEY) return true;
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(k));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("") === WEBHOOK_HASH;
}

async function holat() {
  try {
    const r = await fetch(HOLAT_URL + "?t=" + Math.floor(Date.now() / 120000), { cf: { cacheTtl: 60 } });
    if (r.ok) return await r.json();
  } catch (e) {}
  return null;
}

async function owner(env, msg) {
  const t = msg.text.trim();
  const reply = (text) => ({ method: "sendMessage", chat_id: msg.chat.id, text: clean(text).replace(/^[ \t]+/gm, "").slice(0, 4000), reply_markup: MENU, disable_web_page_preview: true });
  const h = await holat();
  const upd = h?.updated ? `\n\n🕒 Янгиланди: ${h.updated}` : "";
  const none = "Маълумот ҳали тайёр эмас, бироздан кейин қайта босинг.";
  const m1k = await m1kText(env, msg, OWNER_ID);
  if (m1k) return m1k;
  if (/^\/ig/.test(t)) return reply(await igOwnerCommand(env, t));
  if (t.includes("1000")) return reply(await m1kStatus(env));
  if (/^\/(start|menu)/.test(t)) return reply("Ассалому алайкум, Абдулмажид ака! 👋 Бошқарув панели тайёр. Пастдаги тугмаларни босинг.\n\n" + HELP);
  if (t.includes("Бугун")) return reply((h?.bugun || none) + upd);
  if (t.includes("Эртага")) return reply((h?.ertaga || none) + upd);
  if (t.includes("Статистика")) return reply((h?.stat || none) + upd);
  if (t.includes("Саҳифалар")) return reply(LINKS);
  if (t.includes("Ёрдам") || t === "/help") return reply(HELP);
  if (t.includes("Нархлар")) {
    const list = await prices();
    const n = list ? list.split("\n").filter(l => l.trim()).length : 0;
    return reply(`💰 Ботда ${n} та қатор нарх бор. Мижозлар нарх сўраса, бот шу рўйхатдан жавоб беради.\n\nНархларни янгилаш: дўкондаги янги Excel файлни Claude чатига юборинг — 5 дақиқада ботга тушади.`);
  }
  const ctx = h ? `\n\nТИЗИМ ҲОЛАТИ (${h.updated}):\n${h.tarmoqlar || ""}\nБУГУН:\n${h.bugun}\nЭРТАГА:\n${h.ertaga}\nСТАТИСТИКА:\n${h.stat}` : "";
  const ans = await ask(env, t, null, "", "\n\nҲозир сен ЭГАНГ Абдулмажид ака билан гаплашяпсан (мижоз эмас). У сендан ўз бизнеси, видеолари, статистикаси ҳақида сўраши мумкин — пастдаги ТИЗИМ ҲОЛАТИ дан жавоб бер, қисқа ва аниқ. Йўқ маълумотни тўқима; янги вазифа берса, «Буни Claude чатига ёзинг» де." + ctx);
  return reply(ans);
}

async function prices() {
  try {
    const r = await fetch(PRICES_URL, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (r.ok) return await r.text();
  } catch (e) {}
  return "";
}

async function ask(env, userText, name, prevBot, extra = "", base = SYSTEM) {
  const list = await prices();
  const sys = (list ? base + "\n\nНАРХЛАР:\n" + list : base) + extra;
  const user = (name ? `(${name} ёзди) ` : "") + userText;
  if (env.GEMINI_KEY) {
    const contents = [];
    if (prevBot) contents.push({ role: "model", parts: [{ text: prevBot }] });
    contents.push({ role: "user", parts: [{ text: user }] });
    for (const gm of GEMINI) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${gm}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_KEY },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sys }] },
            contents,
            generationConfig: { maxOutputTokens: 2000 },
          }),
          signal: AbortSignal.timeout(12000),
        });
        const d = await r.json();
        const t = (d?.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
        if (t) return t;
      } catch (e) {}
    }
  }
  const messages = [{ role: "system", content: sys }];
  if (prevBot) messages.push({ role: "assistant", content: prevBot });
  messages.push({ role: "user", content: user });
  const tries = [
    [MODEL, { messages, max_completion_tokens: 2000, chat_template_kwargs: { enable_thinking: false } }],
    ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", { messages, max_tokens: 600 }],
  ];
  for (const [model, input] of tries) {
    try {
      const out = await env.AI.run(model, input);
      let t = out?.choices?.[0]?.message?.content ?? out?.response ?? "";
      if (typeof t !== "string") t = JSON.stringify(t);
      t = t.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
      if (t) return t;
    } catch (e) {}
  }
  return fallback();
}

function clean(t) {
  return t.replace(/\*\*|__|^#+\s*/gm, "").replace(/\$([^$\n]+)\$/g, "$1").replace(/\\times/g, "×").replace(/\\approx/g, "≈");
}

function fallback() {
  return "Кечирасиз, ҳозир жавоб бера олмадим 🙏 Бироздан кейин яна ёзиб кўринг.";
}
