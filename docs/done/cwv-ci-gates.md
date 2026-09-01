# CWV CI gates

**Shipped:** 2026-09-02

## What shipped

- `.github/workflows/perf-ci.yml` — build, `size-limit`, Lighthouse CI on 12 URLs
- `lighthouserc.js` — block CLS ≤0.05, perf ≥0.85; warn LCP/TBT
- `.size-limit.json` — bundle byte budget
- `.github/workflows/unlighthouse-pseo.yml` — weekly pSEO long-tail sample (notify-only)
- `scripts/pseo/shot-byte-budget.mjs` — CDN display.webp ≤120 KB gate

## Verification

```bash
npm run build && npm run size-limit
npx lhci autorun  # with dev server running
```
