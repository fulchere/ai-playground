# CDN setup ops

**Shipped:** 2026-09-02  
**Runbook:** [r2-cdn-monitoring.md](../ops/r2-cdn-monitoring.md)

## What shipped

### Cloudflare (free tier, configured via Wrangler + API)

| Item | Status |
|------|--------|
| R2 bucket `forgekit-binaries` + `forgekit-binaries-dev` | Live |
| Custom domain `cdn.useforgekit.dev` | SSL active, enabled |
| Public `*.r2.dev` URL | Disabled on prod |
| Tiered Cache + Smart Tiered Cache topology | Enabled |
| HTTP/3 | Enabled |
| 5 cache rules (`display.webp`, `thumb.webp`, `full.*`, `meta.json`, `/pdfs/*`) | Deployed |
| Compression off for `.webp`, `.png`, `.pdf` on CDN host | Deployed |

### App + monitoring

- `R2_*` credentials in `.env.local` and Vercel Production + Preview (confirmed 2026-09-02)
- Daily CrUX monitor: `scripts/ops/crux-monitor.mjs` + `.github/workflows/crux-monitor.yml`
- Performance CI passing: size-limit (650 KB brotlied client chunks), Lighthouse CI on 12 live routes

### Explicitly not shipped (per free-tier policy)

- Cloudflare budget alerts / paid add-ons
- Weekly R2 cache GraphQL report cron (removed)

## Remaining ops

- [ ] After T0 shot seed: `npm run pseo:export-shot-assets` and commit manifest

## Verification

```bash
npm run ops:crux-monitor
npx wrangler r2 bucket domain list forgekit-binaries
curl -sI "https://cdn.useforgekit.dev/shots/public/0a1e76390801ae25/display.webp" | grep -i cf-cache-status
npm run build && npm run size-limit
```
