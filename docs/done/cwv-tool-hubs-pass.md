# CWV pass on tool hubs — Shipped

**Completed:** 2026-08-27  
**Backlog:** [performance-and-assets.md](../todo/performance-and-assets.md) P1

## Summary

Optimized all six `/tools/*` hub pages for Core Web Vitals: static hero LCP images, CLS-safe playground skeletons, deferred motion/analytics chrome, and lazy-loaded below-fold islands.

## Changes

### Tool hub LCP

- Added `ToolHeroImage` with per-tool static posters from `/marketing/*`
- Hero renders first in `ToolContentShell` (before breadcrumbs/H1)
- Uses native `<img fetchPriority="high">` + `react-dom` `preload()` — avoids `next/image` optimizer hop (~870 ms render delay eliminated on screenshot lab run)

### Lightweight `/tools/*` shell

- `SiteMotionChrome` skips `MotionProvider` + `ScrollProgress` on `/tools/*`
- `ToolsAwareVisitTracker` defers visit analytics on tool routes
- `src/app/tools/layout.tsx` documents the lightweight route group

### JS budget

- `ToolShellLazy` skeleton with `min-h-[28rem]` (CLS fix)
- `CodeExamplesTabs` dynamically imported in `ToolContentShell`
- `sonner` toast lazy-loaded on first share copy in `ToolShell`

### Partial Prerender audit (pSEO)

- `ScreenshotPreview` → `ScreenshotPreviewLazy` (`ssr: false`) on screenshot pSEO pages
- `LiveApiDemo` → `LiveApiDemoLazy` on hub/demo pSEO pages (8 routes)
- pSEO shells remain static from JSON; `ScreenshotLcpImage` stays server-side LCP
- `cacheComponents: true` confirmed — tool pages build as static `○`

## Lab results (local prod build, mobile Lighthouse)

| Page | Before (prod lab) | After (local lab) | CLS before → after |
|------|-------------------|-------------------|---------------------|
| `/tools/screenshot` | LCP 3.4 s, CLS 0.149 | LCP 3.0 s, score 94 | 0.149 → 0 |
| `/tools/pdf` | LCP 3.0 s | LCP 3.0 s, score 94 | 0 → 0 |
| `/tools/qr` | LCP 3.4 s | **LCP 1.9 s**, score 100 | 0 → 0 |
| `/tools/og` | — | LCP 3.5 s, score 91 | → 0 |
| `/tools/link-preview` | — | LCP 3.8 s, score 88 | → 0 |
| `/tools/json-validator` | — | LCP 3.7 s, score 89 | → 0 |

**Field p75 target (LCP ≤ 1.8 s)** — re-measure on production after deploy via Vercel Speed Insights (28-day CrUX window). Lab variance remains on some routes; optional follow-up is `experimental.inlineCss` A/B per [cwv-playbook.md](../playbooks/cwv-playbook.md) P2.

## Verification

```bash
npm run typecheck
npm run build
npx lighthouse https://useforgekit.dev/tools/qr --form-factor=mobile --only-categories=performance
```

## Out of scope

- Streaming PDF responses (P2 in backlog)
- Egress monitoring for pSEO live previews (P3)
- `inlineCss` A/B (optional P2 if field LCP still high post-deploy)
