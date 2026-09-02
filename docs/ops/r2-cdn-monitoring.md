# R2 & CDN setup (free tier)

**Done record:** [cdn-monitoring-ops.md](../done/cdn-monitoring-ops.md)  
**Track:** [performance-and-assets.md](../done/performance-and-assets.md)

One-time Cloudflare setup for `cdn.useforgekit.dev`. Use only **free** zone features — no paid add-ons (Argo, Cache Reserve, Workers paid tier, etc.).

## R2 bucket — setup complete (2026-09-02)

- [x] Buckets `forgekit-binaries` (prod) / `forgekit-binaries-dev` (preview)
- [x] Custom domain `cdn.useforgekit.dev` on prod bucket (SSL active)
- [x] Disable public `*.r2.dev` URLs on prod
- [x] `R2_*` env vars in `.env.local` (local dev)
- [x] `R2_*` env vars on Vercel Production + Preview (confirmed 2026-09-02)

## Caching — setup complete (2026-09-02)

- [x] **Smart Tiered Cache** enabled (Tiered Cache on + Smart topology)
- [x] **HTTP/3** enabled (Network)
- [x] Cache rules on `cdn.useforgekit.dev`:

| Match | Edge TTL |
|-------|----------|
| `*/shots/*/display.webp` | 1 year, ignore query string |
| `*/shots/*/thumb.webp` | 1 year, ignore query string |
| `*/shots/*/full.*` | 1 year |
| `*/shots/*/meta.json` | 1 hour |
| `/pdfs/*` | 1 year |

- [x] Disable edge compression on `.webp`, `.png`, `.pdf` (compression rule)

## Verification

```bash
npx wrangler r2 bucket domain list forgekit-binaries
npx wrangler r2 bucket dev-url get forgekit-binaries   # expect: disabled

curl -sI "https://cdn.useforgekit.dev/shots/public/0a1e76390801ae25/display.webp" | tr -d '\r' | grep -iE 'cf-cache-status|cache-control'
# Repeat request — expect cf-cache-status: HIT
```

Verified 2026-09-02: first request MISS, second HIT; `cache-control: public, max-age=31536000, immutable`.

## Field performance (free)

- `@vercel/speed-insights` in app layout (free tier)
- `npm run ops:crux-monitor` / `.github/workflows/crux-monitor.yml` (CrUX API, no charge)

## Ongoing ops (weekly)

1. `/dashboard/pseo` → Shot seed queue panel
2. Vercel → Usage → Image Optimization (should stay flat with `unoptimized` CDN heroes)
3. If cache misses spike, re-check cache rules in Cloudflare dashboard (Caching → Cache Rules)
