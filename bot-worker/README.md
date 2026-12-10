@yordamchialikbot коди. Cloudflare Workers Builds шу папкадан (ветка claude/project-thread-blg2gy) автоматик deploy қилади.
Махфий калит GEMINI_KEY кодда эмас, Cloudflare'да сақланади.

## Instagram автожавоб (Chatplace ўрнига, 2026-12-10)
- `ig.js`: webhook `https://alikbot.tadzibaevalik6.workers.dev/ig` (verify token `pulodchon2026`), privacy page `/privacy`.
- Comment with «нарх» → private DM + public reply; other comments → short Gemini reply; DMs → Gemini with price list; story reply → greeting with WhatsApp buttons (once/day).
- Token & Instagram app secret live in KV `IGKV` (auto-provisioned). Owner sends them to the Telegram bot: `/igtoken ...`, `/igsecret ...`; status `/igholat`, pause `/igoff`, `/igon`.
- Daily cron refreshes the 60-day token.
