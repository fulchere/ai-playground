# R2 & CDN monitoring runbook

**Backlog:** [performance-and-assets.md](../todo/performance-and-assets.md) — R2 origin-fetch & CDN cache monitoring  
**Done record:** [asset-pipeline.md](../done/asset-pipeline.md)

## Manual Cloudflare setup (one-time)

Complete these in the Cloudflare dashboard before pSEO shot traffic scales.

### R2 bucket

- [ ] Buckets `forgekit-binaries` (prod) / `forgekit-binaries-dev` (preview)
- [ ] Custom domain `cdn.useforgekit.dev` connected to prod bucket
- [ ] **Disable** public `*.r2.dev` URLs on prod bucket
- [ ] Production `R2_*` env vars on Vercel (preview + prod)

### Smart Tiered Cache

- [ ] Caching → Tiered Cache → **Smart Tiered Cache** enabled (free)

### Cache rules (5 + compression)

| # | Match | Edge TTL | Notes |
|---|-------|----------|-------|
| 1 | `cdn.useforgekit.dev/shots/*/display.webp` | 1 year | Ignore query string |
| 2 | `cdn.useforgekit.dev/shots/*/thumb.webp` | 1 year | Ignore query string |
| 3 | `cdn.useforgekit.dev/shots/*/full.*` | 1 year | PNG/WebP originals |
| 4 | `cdn.useforgekit.dev/shots/*/meta.json` | 1 hour | JSON not cached by default |
| 5 | `cdn.useforgekit.dev/pdfs/*` | 1 year | Immutable PDFs |
| 6 | Compression rule | — | **Disable** compression on `.webp`, `.png`, `.pdf` (already compressed) |

### Protocol

- [ ] HTTP/3 enabled on zone

### Budget alerts

- [ ] Cloudflare Billing → Billable Usage → alerts at **$10** and **$25**
- [ ] Vercel → Usage → Image Optimization spend alerts at 50% / 75% / 100%
- [ ] Vercel Pro Spend Management alerts

### Verification

```bash
curl -sI "https://cdn.useforgekit.dev/shots/public/<hash>/display.webp" | grep -i cf-cache-status
# Expect HIT on repeat requests
```

## Automated monitoring

| Job | Schedule | Command / route |
|-----|----------|-----------------|
| R2 + CDN cache report | Weekly Sun 05:00 UTC | `GET /api/cron/r2-cache-report` or `npm run ops:r2-cache-report` |
| CrUX origin + canaries | Daily 06:00 UTC | `.github/workflows/crux-monitor.yml` |

### Env vars

| Var | Purpose |
|-----|---------|
| `CLOUDFLARE_API_TOKEN` | GraphQL analytics (Zone Analytics) |
| `CLOUDFLARE_ZONE_ID` | Zone for `useforgekit.dev` / CDN hostname |
| `CRUX_API_KEY` | Chrome UX Report API (optional; public API works without key at low volume) |
| `CRON_SECRET` | Vercel cron auth |

### Weekly review

1. Check `/dashboard/pseo` → Shot seed queue panel (pending, failed, stale)
2. Review `r2-cache-report` JSON output: CDN cache hit ratio, R2 Class B ops trend
3. Vercel dashboard → Image Optimization transforms (should stay flat after `unoptimized` CDN heroes)
4. If cache hit ratio &lt; 90% on `display.webp`, verify cache rules and Smart Tiered Cache
