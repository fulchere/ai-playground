# CWV Baseline — Tool Hubs

**Captured:** 2026-08-26 (pre-deploy of P1 fixes)  
**Method:** Lighthouse mobile, production `useforgekit.dev`

## Baseline (before ToolShellLazy + font fixes deploy)

| Page | Perf score | LCP | CLS | TBT |
|------|------------|-----|-----|-----|
| `/tools/screenshot` | 87 | 3.9 s | 0 | 50 ms |
| `/tools/pdf` | 94 | 3.0 s | 0 | — |
| `/tools/qr` | 86 | 3.4 s | 0 | — |

**LCP element (screenshot):** H1 + hero text block (font-driven; no hero image on tool hubs).

**JS weight (screenshot):** ~393 KiB total page weight (lab).

**Engineering targets:** LCP ≤ 1.8 s, INP ≤ 150 ms, CLS ≤ 0.05 (field p75).

## Post-P1 re-measure (prod, 2026-08-27, before CWV pass)

| Page | Perf score | LCP | CLS | Notes |
|------|------------|-----|-----|-------|
| `/tools/screenshot` | 85 | 3.4 s | 0.149 | Font-bound H1 still LCP; CLS from ToolShell lazy load |

P1 fixes (`ToolShellLazy`, `adjustFontFallback`) shipped but LCP remained ~3 s and CLS regressed on prod lab.

## Post CWV pass (local prod build, 2026-08-27)

After hero LCP images, static `/marketing/*` assets, motion chrome skip on `/tools/*`, and lazy islands:

| Page | Perf score | LCP | CLS |
|------|------------|-----|-----|
| `/tools/screenshot` | 94 | 3.0 s | 0 |
| `/tools/pdf` | 94 | 3.0 s | 0 |
| `/tools/qr` | 100 | 1.9 s | 0 |
| `/tools/og` | 91 | 3.5 s | 0 |
| `/tools/link-preview` | 88 | 3.8 s | 0 |
| `/tools/json-validator` | 89 | 3.7 s | 0 |

**LCP element:** Static hero `<img>` (`ToolHeroImage`). Element render delay dropped from ~929 ms to ~56 ms on screenshot after bypassing `next/image`.

**CLS:** Fixed at 0 on all tool hubs via reserved `min-h-[28rem]` playground skeleton.

Re-run on production after deploy:

```bash
npx lighthouse https://useforgekit.dev/tools/screenshot --form-factor=mobile --only-categories=performance
npx lighthouse https://useforgekit.dev/tools/pdf --form-factor=mobile --only-categories=performance
npx lighthouse https://useforgekit.dev/tools/qr --form-factor=mobile --only-categories=performance
npx lighthouse https://useforgekit.dev/tools/og --form-factor=mobile --only-categories=performance
npx lighthouse https://useforgekit.dev/tools/link-preview --form-factor=mobile --only-categories=performance
npx lighthouse https://useforgekit.dev/tools/json-validator --form-factor=mobile --only-categories=performance
```

Review field data in Vercel → Speed Insights after 28-day CrUX window.

## P1 fixes shipped (earlier)

| Fix | File |
|-----|------|
| `adjustFontFallback` + mono `preload: false` | [src/app/layout.tsx](../../src/app/layout.tsx) |
| Client-only ToolShell island (`ssr: false`) | [src/components/tools/ToolShellLazy.tsx](../../src/components/tools/ToolShellLazy.tsx) |
| Tighter H1 tracking on tool hubs | [src/components/tools/ToolContentShell.tsx](../../src/components/tools/ToolContentShell.tsx) |
| Speed Insights | Already in root layout |

## CWV pass shipped (2026-08-27)

| Fix | File |
|-----|------|
| Static hero LCP per tool | [src/components/tools/ToolHeroImage.tsx](../../src/components/tools/ToolHeroImage.tsx), [src/lib/tools/hero-assets.ts](../../src/lib/tools/hero-assets.ts) |
| Skip motion/react on `/tools/*` | [src/components/layout/SiteMotionChrome.tsx](../../src/components/layout/SiteMotionChrome.tsx) |
| Defer visit tracker on tools | [src/components/analytics/ToolsAwareVisitTracker.tsx](../../src/components/analytics/ToolsAwareVisitTracker.tsx) |
| Lazy CodeExamplesTabs + ToolShell skeleton | [src/components/tools/ToolContentShell.tsx](../../src/components/tools/ToolContentShell.tsx), [ToolShellLazy.tsx](../../src/components/tools/ToolShellLazy.tsx) |
| Lazy sonner in ToolShell | [src/components/tools/ToolShell.tsx](../../src/components/tools/ToolShell.tsx) |
| pSEO dynamic islands lazy | [ScreenshotPreviewLazy.tsx](../../src/components/pseo/ScreenshotPreviewLazy.tsx), [LiveApiDemoLazy.tsx](../../src/components/seo/LiveApiDemoLazy.tsx) |

See [cwv-tool-hubs-pass.md](./cwv-tool-hubs-pass.md).
