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

## P1 fixes shipped

| Fix | File |
|-----|------|
| `adjustFontFallback` + mono `preload: false` | [src/app/layout.tsx](../../src/app/layout.tsx) |
| Client-only ToolShell island (`ssr: false`) | [src/components/tools/ToolShellLazy.tsx](../../src/components/tools/ToolShellLazy.tsx) |
| Tighter H1 tracking on tool hubs | [src/components/tools/ToolContentShell.tsx](../../src/components/tools/ToolContentShell.tsx) |
| Speed Insights | Already in root layout |

## Re-measure after deploy

```bash
npx lighthouse https://useforgekit.dev/tools/screenshot --form-factor=mobile --only-categories=performance
npx lighthouse https://useforgekit.dev/tools/pdf --form-factor=mobile --only-categories=performance
npx lighthouse https://useforgekit.dev/tools/qr --form-factor=mobile --only-categories=performance
```

Review field data in Vercel → Speed Insights after 28-day CrUX window.

## Remaining (P2)

- AVIF/WebP + LQIP on marketing heroes
- API binary delivery headers / object storage
- Partial Prerender audit on pSEO shells with dynamic stats
