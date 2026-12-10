# TikTok avto-post (Buffer, bepul)
- `queue.json` ga yozuv qo‘shib push qiling: `{"key":"serial-ep12","video":"https://raw.githubusercontent.com/Abdulmajid099/Orzudagi-uy/main/v/ep12.mp4","caption":"...","due":"2026-12-10T20:02:00+05:00"}`
- `due` bo‘sh yoki o‘tgan bo‘lsa — darhol chiqadi. Kelajakda bo‘lsa — Buffer o‘sha vaqtda chiqaradi.
- GitHub Action (`.github/workflows/tiktok.yml`) Buffer API orqali yuboradi, natija `done.json` ga yoziladi.
- Kerak: repo secret `BUFFER_API_KEY` (publish.buffer.com/settings/api). Buffer bepul: bir vaqtda 10 tagacha navbat.
- Ixtiyoriy: `"network":"youtube"` (yoki instagram), `"title":"..."`, `"ai":true`, `"meta":{...}` (Buffer metadata, masalan YouTube `{"type":"short","privacy":"public","categoryId":"26"}`).
- Holat: `status.json` (status sent + externalLink = chiqdi).
