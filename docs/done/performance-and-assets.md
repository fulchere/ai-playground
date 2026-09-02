# Performance & assets (CWV + pipeline)

**Shipped:** 2026-09-02  
**Playbooks:** [CWV](../playbooks/cwv-playbook.md) · [Asset pipeline](../playbooks/asset-pipeline-playbook.md)

Track complete. Sub-initiatives have their own done records.

## Done records (by area)

| Area | Record |
|------|--------|
| Hybrid delivery (R2, posters, jobs) | [asset-pipeline.md](./asset-pipeline.md) |
| Tool hub LCP/CLS pass | [cwv-tool-hubs-pass.md](./cwv-tool-hubs-pass.md) |
| pSEO CDN heroes (`unoptimized`, preconnect) | [pseo-shot-seeding.md](./pseo-shot-seeding.md) |
| PDF stream → R2 + presigned download | [pdf-streaming-download.md](./pdf-streaming-download.md) |
| Cloudflare R2 CDN (free tier) | [cdn-monitoring-ops.md](./cdn-monitoring-ops.md) |
| Lab CI gates (LHCI, size-limit) | [cwv-ci-gates.md](./cwv-ci-gates.md) |
| Field p75 monitoring stack | [cwv-field-remeasure.md](./cwv-field-remeasure.md) |
| App-wide perf roadmap | [app-wide-perf-roadmap.md](./app-wide-perf-roadmap.md) |

## What shipped (summary)

### P1 — Core Web Vitals
- Speed Insights + CrUX baseline; IBM Plex `adjustFontFallback`
- `ToolShellLazy`; single LCP hero per marketing page; PPR on pSEO shells
- Lab targets met on tool hubs; field re-measure stack deployed

### P2 — Marketing images & API binaries
- AVIF/WebP + LQIP; strict `remotePatterns`; ForgeMark + lucide exports
- Explicit API `Content-Type` / `Content-Disposition`; R2 for product binaries
- Streaming PDF upload + immutable cache headers

### P3 — Cost & infra
- Hybrid image policy documented; `iad1` + `maxDuration` on capture routes
- Cloudflare Smart Tiered Cache, cache rules, compression off for pre-compressed assets

## Verification

```bash
npm run build && npm run size-limit
npx lhci autorun          # with prod server on :3000
npm run ops:crux-monitor
curl -sI "https://cdn.useforgekit.dev/shots/public/0a1e76390801ae25/display.webp" | grep -i cf-cache-status
```

## Ongoing ops (not code backlog)

- Re-check Speed Insights p75 after T0 shot seed deploy ([cwv-field-remeasure.md](./cwv-field-remeasure.md))
- Weekly CrUX cron (`.github/workflows/crux-monitor.yml`)
- Cloudflare + R2 env setup **complete** (local + Vercel) — ongoing monitoring: [r2-cdn-monitoring.md](../ops/r2-cdn-monitoring.md)
