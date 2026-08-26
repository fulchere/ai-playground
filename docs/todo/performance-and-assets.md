# Performance — CWV & Asset Pipeline

**Playbooks:**

- [Core Web Vitals](../playbooks/cwv-playbook.md)
- [Asset Pipeline](../playbooks/asset-pipeline-playbook.md)

## P1 — Core Web Vitals

- [x] Speed Insights / CrUX baseline on tool hubs — `@vercel/speed-insights` in layout; baseline in [done record](../done/cwv-baseline.md)
- [x] Font subsetting via `next/font`; eliminate layout shift from web fonts — `adjustFontFallback` on Geist
- [x] Defer non-critical JS; keep ToolShell interactive island under ~50–80 KB gzipped — `ToolShellLazy` client-only load
- [ ] Single LCP hero per marketing page with `priority` / preload
- [ ] Partial Prerender audit — ensure pSEO pages stream dynamic stats without blocking shell
- [ ] Target field p75: LCP ≤ 1.8s, INP ≤ 150ms, CLS ≤ 0.05 on mobile

## P2 — Marketing images & fonts

- [ ] AVIF/WebP policy with explicit `quality` and `sizes` on all heroes
- [ ] Blur placeholders (LQIP) for above-the-fold images
- [ ] Strict `remotePatterns` for any CMS/UGC images
- [ ] SVG icon system audit (inline vs sprite vs component)

## P2 — API binary delivery

- [ ] Screenshot/PDF/OG/QR responses: explicit `Content-Type`, `Content-Disposition`, cache keys
- [ ] Object storage (R2/Blob) for generated binaries — not `/_next/image`
- [ ] Streaming large PDF responses from Route Handlers
- [ ] Cache-Control strategy for immutable API outputs vs marketing assets

## P3 — Cost & infra

- [ ] Vercel Image Optimization cost review vs self-hosted sharp pipeline
- [ ] Fluid Compute / region pinning for screenshot worker latency
- [ ] Egress monitoring on high-volume pSEO image previews (when live screenshots ship)

## References

- pSEO pages must stay fast static shells (see playbook § companion note)
- Tool pages: `src/components/tools/ToolShell.tsx`, `ToolContentShell.tsx`
