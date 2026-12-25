// «ABDULMAJID 1000» — кунлик вазифа назорати (26.12.2026 – 01.01.2027)
// Вақтлар Душанбе (UTC+5). Ҳолат IGKV да "m1k:<сана>" калитида сақланади.
// Бот токени KV "tgtoken" да (Telegram webhook URL ?tk= орқали бир марта келади).

export const START = "2026-12-26";
export const END = "2027-01-01";
const TZ = 5 * 3600 * 1000;
const CUTOFF = 20 * 60 + 30; // 20:30 дан кейин ёзмайди
const RETRY = 60 * 60 * 1000;

// Хўжанд намоз вақтлари (MWL 18°/17°, Ҳанафий аср), дақиқада: бомдод, пешин, аср, шом, хуфтон
const PT = {"2026-12-26": [365, 743, 921, 1021, 1114], "2026-12-27": [365, 743, 921, 1022, 1115], "2026-12-28": [365, 744, 922, 1023, 1115], "2026-12-29": [366, 744, 923, 1023, 1116], "2026-12-30": [366, 745, 924, 1024, 1117], "2026-12-31": [366, 745, 924, 1025, 1117], "2027-01-01": [366, 746, 925, 1026, 1118]};
export const PRAYERS = ["bomdod", "peshin", "asr", "shom", "xufton"];
const PNAME = { bomdod: "Бомдод", peshin: "Пешин", asr: "Аср", shom: "Шом", xufton: "Хуфтон" };
const AFTER = 10; // намоз вақтидан 10 дақиқа ўтиб сўрайди
const AYAT = [
  "«Сабр ва намоз билан (Аллоҳдан) ёрдам сўранглар. Албатта, Аллоҳ сабр қилувчилар билан биргадир». (Бақара, 153)",
  "«Намозларни, хусусан, ўрта намозни муҳофаза қилинглар ва Аллоҳ учун итоаткор бўлиб туринглар». (Бақара, 238)",
  "«Намозни барпо қил. Албатта, намоз фаҳш ва мункар ишлардан қайтаради. Аллоҳнинг зикри эса энг улуғдир». (Анкабут, 45)",
  "«Албатта, Мен Аллоҳдирман, Мендан ўзга илоҳ йўқ. Бас, Менга ибодат қил ва Мени зикр қилиш учун намозни барпо қил». (Тоҳа, 14)",
  "«Батаҳқиқ, мўминлар нажот топдилар. Улар намозларида хушуъ қилувчилардир». (Муъминун, 1–2)",
  "«Албатта, намоз мўминларга вақти белгиланган ҳолда фарз қилингандир». (Нисо, 103)",
  "«Куннинг икки тарафида ва кечанинг бир бўлагида намозни барпо қил. Албатта, яхшиликлар ёмонликларни кетказади». (Ҳуд, 114)",
  "«Қуёш оғганидан то кеча қоронғулигигача намозни барпо қил ва бомдод Қуръонини ҳам. Албатта, бомдод Қуръонига (фаришталар) гувоҳ бўлади». (Исро, 78)",
  "«Улар ғайбга иймон келтирадилар, намозни барпо қиладилар ва Биз уларга берган ризқдан инфоқ қиладилар». (Бақара, 3)",
  "«Эй ўғилчам, намозни барпо қил, яхшиликка буюр, ёмонликдан қайтар ва ўзингга етган мусибатга сабр қил». (Луқмон, 17)",
  "«Роббим, мени ва зурриётимдан бўлганларни намозни барпо қилувчи қилгин. Роббимиз, дуоимни қабул эт». (Иброҳим, 40)",
  "«Улар намозларини муҳофаза қилувчилардир». (Муъминун, 9)",
  "«Улар намозларида бардавом бўлувчилардир». (Маориж, 23)",
  "«Батаҳқиқ, покланган ва Роббисининг исмини зикр қилиб, намоз ўқиган киши нажот топди». (Аъло, 14–15)",
  "«Аҳлингни намозга буюр ва унга (ўзинг ҳам) сабр билан бардавом бўл. Биз сендан ризқ сўрамаймиз, Биз сени ризқлантирамиз». (Тоҳа, 132)",
  "«Сабр ва намоз билан ёрдам сўранглар. Албатта, у хокисорлардан бошқаларга оғирдир». (Бақара, 45)",
  "«Намозни барпо қилинглар, закотни беринглар ва рукуъ қилувчилар билан бирга рукуъ қилинглар». (Бақара, 43)",
  "«Мўминлар бир-бирларига дўстдирлар: яхшиликка буюрадилар, ёмонликдан қайтарадилар, намозни барпо қиладилар». (Тавба, 71)",
];
const JUMA = "«Эй иймон келтирганлар, жума куни намозга чақирилганда Аллоҳнинг зикрига шошилинглар ва савдони тарк қилинглар. Агар билсангиз, бу сизлар учун яхшидир». (Жумуа, 9)";

export const ITEMS = {
  tahajjud: "🌙 Таҳажжуд",
  bomdod: "🌅 Бомдод намози",
  peshin: "☀️ Пешин намози",
  asr: "🌤 Аср намози",
  shom: "🌇 Шом намози",
  xufton: "🌃 Хуфтон намози",
  quran: "📖 Қуръон 15 дақиқа",
  kitob: "📚 Китоб 10 дақиқа",
  maxsus: "⭐ Махсус вазифа",
  telefon: "📵 Телефон 1 соатдан ошмади",
};
const SLOT = { tahajjud: "m", quran: "m", kitob: "a", maxsus: "a", telefon: "e", bomdod: "p_bomdod", peshin: "p_peshin", asr: "p_asr", shom: "p_shom", xufton: "p_xufton" };
const ORDER = ["bomdod", "peshin", "asr", "shom", "xufton", "tahajjud", "quran", "kitob", "maxsus", "telefon"];
const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
export function prayerText(date, p) {
  const k = PRAYERS.indexOf(p), di = days().indexOf(date);
  const juma = p === "peshin" && wdOf(date) === 5;
  const ayat = juma ? JUMA : AYAT[(di * 5 + k) % AYAT.length];
  return `🕌 ${juma ? "Жума" : PNAME[p]} намози (Хўжанд вақти ${fmt(PT[date][k])})\n\n${ayat}\n\nАбдулмажид ака, ${juma ? "жума" : PNAME[p].toLowerCase()} намозини ўқидингизми?`;
}
const SPECIAL = {
  1: "Ҳафталик мақсадларни ёзиш",
  2: "10 бет китоб ўқиш",
  3: "Бизнесдаги 3 та муаммони ёзиш",
  4: "30 дақиқа янги билим олиш",
  5: "Дуо, зикр ва Қуръон",
  6: "Оила билан вақт ўтказиш",
  0: "Ҳафтани таҳлил қилиш",
};
const WD = ["якшанба", "душанба", "сешанба", "чоршанба", "пайшанба", "жума", "шанба"];
const MONTH = { "12": "декабрь", "01": "январь" };

export function local(now) {
  const d = new Date(now + TZ);
  return { date: d.toISOString().slice(0, 10), hm: d.getUTCHours() * 60 + d.getUTCMinutes(), wd: d.getUTCDay() };
}
function wdOf(date) { return new Date(date + "T00:00:00Z").getUTCDay(); }
export function special(date) { return SPECIAL[wdOf(date)]; }
function nice(date) { return `${+date.slice(8)} ${MONTH[date.slice(5, 7)]}, ${WD[wdOf(date)]}`; }
function days() {
  const out = [];
  for (let t = Date.parse(START + "T00:00:00Z"); t <= Date.parse(END + "T00:00:00Z"); t += 86400000) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
}
const inRange = (date) => date >= START && date <= END;

async function load(env, date) {
  const s = await env.IGKV.get("m1k:" + date);
  const d = s ? JSON.parse(s) : {};
  return { items: {}, retry: {}, sent: {}, texts: {}, q: {}, ...d };
}
async function save(env, date, st) { await env.IGKV.put("m1k:" + date, JSON.stringify(st), { expirationTtl: 60 * 86400 }); }

async function tg(env, method, body) {
  const tok = await env.IGKV.get("tgtoken");
  if (!tok) return null;
  const r = await fetch(`https://api.telegram.org/bot${tok}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
  try { return await r.json(); } catch { return null; }
}

function label(item, date) { return item === "maxsus" ? `⭐ ${special(date)}` : ITEMS[item]; }
function kb(date, items) {
  return { inline_keyboard: items.flatMap((i) => [
    [{ text: label(i, date), callback_data: `k|${date}|${i}|i` }],
    [{ text: "✅ Ҳа", callback_data: `k|${date}|${i}|y` }, { text: "⏳ Ҳали йўқ", callback_data: `k|${date}|${i}|n` }],
  ]) };
}

async function ask(env, chat, date, text, items) {
  return tg(env, "sendMessage", { chat_id: chat, text, reply_markup: kb(date, items) });
}

export function morningText(date) {
  const t = PT[date].map((m, k) => `${PNAME[PRAYERS[k]]} ${fmt(m)}`).join(" · ");
  return `🎯 ABDULMAJID 1000 — ${nice(date)}\n\nАссалому алайкум, Абдулмажид ака! Хайрли тонг ☀️\n\nБугунги махсус вазифа: ⭐ ${special(date)}\n🕌 Намоз вақтлари (Хўжанд): ${t}\n\nЭрталабки амаллар бажарилдими?`;
}

// Cron: ҳар 15 дақиқада (03:00–15:45 UTC)
export async function tick(env, owner, now = Date.now()) {
  if (!env.IGKV) return;
  const { date, hm } = local(now);
  if (!inRange(date) || hm > CUTOFF) return;
  if (!(await env.IGKV.get("tgtoken"))) return;
  const st = await load(env, date);
  const shown = new Set();

  for (const [k, p] of PRAYERS.entries()) {
    const due = PT[date][k] + AFTER;
    if (hm >= due && hm < due + 90 && !st.sent["p_" + p] && !st.items[p]) {
      st.sent["p_" + p] = 1; await save(env, date, st);
      await ask(env, owner, date, prayerText(date, p), [p]);
      shown.add(p);
    }
  }
  if (hm >= 8 * 60 && !st.sent.m) {
    st.sent.m = 1; await save(env, date, st);
    await ask(env, owner, date, morningText(date), ["tahajjud", "quran"]);
    ["tahajjud", "quran"].forEach((i) => shown.add(i));
  }
  if (hm >= 15 * 60 && !st.sent.a) {
    st.sent.a = 1; await save(env, date, st);
    await ask(env, owner, date, `🎯 ABDULMAJID 1000 — кундузги текширув (15:00)\n\nКитоб ўқилдими? Махсус вазифа (⭐ ${special(date)}) бажарилдими?`, ["kitob", "maxsus"]);
    ["kitob", "maxsus"].forEach((i) => shown.add(i));
  }
  if (hm >= 20 * 60 && !st.sent.e) {
    st.sent.e = 1; await save(env, date, st);
    const carry = [...PRAYERS, "tahajjud", "quran", "kitob", "maxsus"].filter((i) => st.items[i] !== "y");
    const done = [...PRAYERS, "tahajjud", "quran", "kitob", "maxsus"].filter((i) => st.items[i] === "y").map((i) => "✅ " + label(i, date).replace(/^\S+ /, "")).join("\n");
    const items = [...carry, "telefon"];
    items.forEach((i) => shown.add(i));
    await ask(env, owner, date, `🌙 ABDULMAJID 1000 — кунлик ҳисобот (${nice(date)})\n\n${done ? "Бугун бажарилди:\n" + done + "\n\n" : ""}Қуйидагиларни белгиланг:`, items);
    const r = await tg(env, "sendMessage", { chat_id: owner, text: "✍️ Бугун нимани ўргандингиз? (шу хабарга жавоб ёзинг)", reply_markup: { force_reply: true, input_field_placeholder: "Бугун ўргандим..." } });
    const st2 = await load(env, date);
    if (r?.result?.message_id) { st2.q.learn = r.result.message_id; await save(env, date, st2); }
  }

  // «Ҳали йўқ» — 1 соатдан кейин яна сўраш
  const st3 = await load(env, date);
  const due = Object.keys(st3.retry).filter((i) => st3.retry[i] <= now && st3.items[i] === "n" && !shown.has(i));
  if (due.length) {
    due.forEach((i) => delete st3.retry[i]); await save(env, date, st3);
    await ask(env, owner, date, "🔁 Эслатма, Абдулмажид ака: буни бажардингизми?", due);
  }
  Object.keys(st3.retry).filter((i) => shown.has(i)).forEach((i) => delete st3.retry[i]);

  if (date === END && hm >= CUTOFF - 1 && !st3.sent.w) await weekly(env, owner);
}

export async function onCallback(env, cq, owner, now = Date.now()) {
  const [, date, item, v] = (cq.data || "").split("|");
  const done = (text) => tg(env, "answerCallbackQuery", { callback_query_id: cq.id, text });
  if (cq.data === "k|start") {
    await done("✅ Тайёр!");
    return { method: "editMessageText", chat_id: cq.message.chat.id, message_id: cq.message.message_id,
      text: "✅ «ABDULMAJID 1000» ёқилди.\n\nЭртадан (26 декабрь) ҳар куни 08:00, 15:00 ва 20:00 да ёзаман. Бўлимни менюдаги «🎯 1000» тугмасидан кўрасиз." };
  }
  if (!date || !ITEMS[item]) { await done(""); return null; }
  if (v === "i") { await done(label(item, date)); return null; }
  const st = await load(env, date);
  if (!st.sent[SLOT[item]]) st.sent[SLOT[item]] = 1;
  st.items[item] = v;
  if (v === "n") st.retry[item] = now + RETRY; else delete st.retry[item];
  await save(env, date, st);
  const late = local(now + RETRY).hm > CUTOFF || local(now + RETRY).date !== date;
  await done(v === "y" ? "Барака топинг! ✅" : late ? "Майли, бугун яна ёзмайман" : "Майли, 1 соатдан кейин яна сўрайман ⏳");
  const name = label(item, date).replace(/^\S+ /, "");
  const tag = v === "y" ? `✅ ${name} — бажарилди` : `⏳ ${name} — ${late ? "ҳали йўқ" : "1 соатдан кейин сўрайман"}`;
  const rows = (cq.message.reply_markup?.inline_keyboard || []).map((row) => {
    if (row[0]?.callback_data?.split("|")[2] !== item) return row;
    if (row.length === 1 && row[0].callback_data.endsWith("|i")) return [{ text: tag, callback_data: `k|${date}|${item}|i` }];
    return v === "y" ? null : [{ text: "✅ Ҳа", callback_data: `k|${date}|${item}|y` }];
  }).filter(Boolean);
  return { method: "editMessageReplyMarkup", chat_id: cq.message.chat.id, message_id: cq.message.message_id, reply_markup: { inline_keyboard: rows } };
}

// Эгасининг матнли жавоби (ўргандим / яхши бажардим). Жавоб берилса — Telegram method, акс ҳолда null.
export async function onText(env, msg, owner, now = Date.now()) {
  const rid = msg.reply_to_message?.message_id;
  if (!rid || !env.IGKV) return null;
  for (const date of [local(now).date, local(now - 86400000).date]) {
    if (!inRange(date)) continue;
    const st = await load(env, date);
    if (st.q.learn === rid) {
      st.texts.learn = msg.text.trim(); await save(env, date, st);
      const r = await tg(env, "sendMessage", { chat_id: owner, text: "👍 Ёзиб қўйдим.\n\n✍️ Бугун нимани яхши бажардингиз? (шу хабарга жавоб ёзинг)", reply_markup: { force_reply: true, input_field_placeholder: "Яхши бажардим..." } });
      const st2 = await load(env, date);
      if (r?.result?.message_id) { st2.q.good = r.result.message_id; await save(env, date, st2); }
      return { method: "setMessageReaction", chat_id: owner, message_id: msg.message_id, reaction: [{ type: "emoji", emoji: "✍" }] };
    }
    if (st.q.good === rid) {
      st.texts.good = msg.text.trim(); await save(env, date, st);
      const text = "✅ Кунлик ҳисобот сақланди. Барака топинг, Абдулмажид ака!\n\n" + dayLine(date, st);
      if (date === END && !st.sent.w) await weekly(env, owner);
      return { method: "sendMessage", chat_id: owner, text };
    }
  }
  return null;
}

function dayLine(date, st) {
  return ORDER.map((i) => `${st.items[i] === "y" ? "✅" : st.items[i] === "n" ? "⏳" : "▫️"} ${label(i, date).replace(/^\S+ /, "")}`).join("\n");
}

export async function status(env, now = Date.now()) {
  const { date } = local(now);
  const plan = `🎯 ABDULMAJID 1000 (26 декабрь – 1 январь)\n\n🕌 Ҳар бир намоз — Хўжанд вақтидан 10 дақиқа ўтиб, битта оят билан сўрайман\n08:00 — таҳажжуд, Қуръон 15 дақиқа + куннинг махсус вазифаси\n15:00 — китоб 10 дақиқа, махсус вазифа\n20:00 — кунлик ҳисобот: ўқилмай қолган намозлар, телефон, нимани ўргандим, нимани яхши бажардим\n«⏳ Ҳали йўқ» десангиз — 1 соатдан кейин яна сўрайман (20:30 гача).\n1 январь кечқурун — ҳафта якуни.\n\nМахсус вазифалар:\nДушанба — ${SPECIAL[1]}\nСешанба — ${SPECIAL[2]}\nЧоршанба — ${SPECIAL[3]}\nПайшанба — ${SPECIAL[4]}\nЖума — ${SPECIAL[5]}\nШанба — ${SPECIAL[6]}\nЯкшанба — ${SPECIAL[0]}`;
  if (!env.IGKV || !inRange(date)) return date < START ? plan + "\n\n⏳ 26 декабрь 08:00 да бошланади." : plan + "\n\n🏁 Ҳафта якунланди.";
  const st = await load(env, date);
  const t = PT[date].map((m, k) => `${PNAME[PRAYERS[k]]} ${fmt(m)}`).join(" · ");
  return `🕌 ${t}\n\n🎯 Бугун (${nice(date)}) — махсус вазифа: ⭐ ${special(date)}\n\n${dayLine(date, st)}` + (st.texts.learn ? `\n\n📘 Ўргандим: ${st.texts.learn}` : "") + (st.texts.good ? `\n👍 Яхши бажардим: ${st.texts.good}` : "");
}

export async function weekly(env, owner) {
  const all = days();
  const sts = [];
  for (const d of all) sts.push(await load(env, d));
  const fin = sts[sts.length - 1];
  fin.sent.w = 1; await save(env, END, fin);
  const n = all.length;
  const cnt = (i) => sts.filter((s) => s.items[i] === "y").length;
  const lines = ORDER.map((i) => {
    const c = cnt(i); return `${c === n ? "🏆" : c >= n - 2 ? "✅" : "▫️"} ${ITEMS[i].replace(/^\S+ /, "")}: ${c}/${n}`;
  });
  const total = ORDER.reduce((a, i) => a + cnt(i), 0);
  const pct = Math.round((100 * total) / (ORDER.length * n));
  const learned = all.map((d, k) => (sts[k].texts.learn ? `• ${+d.slice(8)}.${d.slice(5, 7)}: ${sts[k].texts.learn}` : null)).filter(Boolean);
  const good = all.map((d, k) => (sts[k].texts.good ? `• ${+d.slice(8)}.${d.slice(5, 7)}: ${sts[k].texts.good}` : null)).filter(Boolean);
  const text = `🏁 ABDULMAJID 1000 — ҳафта якуни (26.12 – 01.01)\n\nУмумий натижа: ${pct}%\n\n${lines.join("\n")}` +
    (learned.length ? `\n\n📘 Бу ҳафта ўргандим:\n${learned.join("\n")}` : "") +
    (good.length ? `\n\n👍 Яхши бажардим:\n${good.join("\n")}` : "") +
    `\n\n${pct >= 80 ? "Зўр ҳафта бўлди, Абдулмажид ака! Аллоҳ қабул қилсин 🤲" : "Яхши бошланди, Абдулмажид ака! Келаси ҳафта янада кучлироқ бўлади 💪"}`;
  await tg(env, "sendMessage", { chat_id: owner, text: text.slice(0, 4000) });
}
