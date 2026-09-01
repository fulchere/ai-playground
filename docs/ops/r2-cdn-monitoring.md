# R2 & CDN setup (free tier)

**Backlog:** [performance-and-assets.md](../todo/performance-and-assets.md)  
**Done record:** [asset-pipeline.md](../done/asset-pipeline.md)

One-time Cloudflare setup for `cdn.useforgekit.dev`. Use only **free** zone features — no paid add-ons (Argo, Cache Reserve, Workers paid tier, etc.).

## R2 bucket

- [ ] Buckets `forgekit-binaries` (prod) / `forgekit-binaries-dev` (preview)
- [ ] Custom domain `cdn.useforgekit.dev` on prod bucket
- [ ] Disable public `*.r2.dev` URLs on prod
- [ ] `R2_*` env vars on Vercel (R2 free tier: 10 GB storage, 1M writes / 10M reads per month)

## Caching (all free)

- [ ] **Smart Tiered Cache** enabled (Caching → Tiered Cache)
- [ ] **HTTP/3** enabled (Network)
- [ ] Cache rules on `cdn.useforgekit.dev`:

| Match | Edge TTL |
|-------|----------|
| `*/shots/*/display.webp` | 1 year, ignore query string |
| `*/shots/*/thumb.webp` | 1 year, ignore query string |
| `*/shots/*/full.*` | 1 year |
| `*/shots/*/meta.json` | 1 hour |
| `/pdfs/*` | 1 year |

- [ ] Disable edge compression on `.webp`, `.png`, `.pdf` (already compressed)

## Verification

```bash
curl -sI "https://cdn.useforgekit.dev/shots/pseo/<hash>/display.webp" | grep -i cf-cache-status
# Repeat request — expect HIT
```

## Field performance (free)

- `@vercel/speed-insights` in app layout (free tier)
- Optional: `npm run ops:crux-monitor` or `.github/workflows/crux-monitor.yml` (CrUX API, no charge)

## Weekly ops (no Cloudflare billing dashboards required)

1. `/dashboard/pseo` → Shot seed queue panel
2. Vercel → Usage → Image Optimization (should stay flat with `unoptimized` CDN heroes)
3. If cache misses spike, re-check cache rules above
