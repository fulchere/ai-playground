# Performance - CWV & Asset Pipeline

**Playbooks:**

- [Core Web Vitals](../playbooks/cwv-playbook.md)
- [Asset Pipeline](../playbooks/asset-pipeline-playbook.md)

**Done record:** [asset-pipeline.md](../done/asset-pipeline.md)

## P1 - Core Web Vitals

- [x] Speed Insights / CrUX baseline on tool hubs - `@vercel/speed-insights` in layout; baseline in [done record](../done/cwv-baseline.md)
- [x] Font subsetting via `next/font`; eliminate layout shift from web fonts - `adjustFontFallback` on IBM Plex
- [x] Defer non-critical JS; keep ToolShell interactive island under ~50–80 KB gzipped - `ToolShellLazy` client-only load
- [x] Single LCP hero per marketing page with `priority` / preload - home poster + pSEO `ScreenshotLcpImage`
- [x] Partial Prerender audit - ensure pSEO pages stream dynamic stats without blocking shell ([done](../done/cwv-tool-hubs-pass.md))
- [x] Target field p75: LCP ≤ 1.8s, INP ≤ 150ms, CLS ≤ 0.05 on mobile - lab CLS fixed; qr lab LCP 1.9s; re-measure field p75 post-deploy

## P2 - Marketing images & fonts

- [x] AVIF/WebP policy with explicit `quality` and `sizes` on all heroes
- [x] Blur placeholders (LQIP) for above-the-fold images
- [x] Strict `remotePatterns` for any CMS/UGC images - CDN marketing + display/thumb only
- [x] SVG icon system audit (inline vs sprite vs component) - ForgeMark + lucide named exports

## P2 - API binary delivery

- [x] Screenshot/PDF/OG/QR responses: explicit `Content-Type`, `Content-Disposition`, cache keys
- [x] Object storage (R2/Blob) for generated binaries - not `/_next/image`
- [x] Streaming large PDF responses from Route Handlers — presigned download + Chromium footer watermark ([done](../done/pdf-streaming-download.md))
- [x] Cache-Control strategy for immutable API outputs vs marketing assets

## P3 - Cost & infra

- [x] Vercel Image Optimization cost review vs self-hosted sharp pipeline - hybrid policy documented; spend alerts checklist in done record
- [x] Fluid Compute / region pinning for screenshot worker latency - `iad1` + `maxDuration` 300 on capture routes
- [x] R2 origin-fetch & CDN cache monitoring — [r2-cdn-monitoring.md](../ops/r2-cdn-monitoring.md); weekly cron; [done](../done/cdn-monitoring-ops.md)

## References

- pSEO pages must stay fast static shells (see playbook § companion note)
- Tool pages: `src/components/tools/ToolShell.tsx`, `ToolContentShell.tsx`
