# wapost — WhatsApp каналга автомат пост

Cloudflare Worker. Ҳар 5 дақиқада репо branch'ларидаги `wa/queue.json` ни ўқиб, вақти келган видеони Whapi орқали WhatsApp каналга ва статусга юборади.
Cloudflare Workers Builds орқали шу папкадан (root: `wa-worker`) деплой қилинади. Secret `WHAPI_TOKEN` дашбордда.

Деплой: 2026-12-07
