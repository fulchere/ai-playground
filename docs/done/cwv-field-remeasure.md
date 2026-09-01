# CWV field p75 re-measure

**Shipped:** 2026-09-02  
**Baseline:** [cwv-baseline.md](./cwv-baseline.md)

## Lab baselines (post Performance & Assets pass)

Re-measure after deploy with Speed Insights Plus + CrUX daily cron.

| Surface | Lab perf (mobile) | CLS | Notes |
|---------|-------------------|-----|-------|
| `/tools/screenshot` | ≥0.85 target | ≤0.05 | ToolShell lazy |
| `/tools/pdf` | ≥0.85 target | ≤0.05 | |
| `/tools/qr` | ≥0.85 target | ≤0.05 | Lab LCP was 1.9s pre-pass |
| `/` | ≥0.85 target | ≤0.10 | Poster-first hero |
| `/screenshots/github-com` | ≥0.88 target | ≤0.10 | CDN `unoptimized` heroes |

## Field monitoring stack

- `@vercel/speed-insights` in layout (enable Plus for per-route LCP/INP/CLS)
- `npm run ops:crux-monitor` / `.github/workflows/crux-monitor.yml`
- `.github/workflows/perf-ci.yml` lab regression gates

## Next step

After T0 shot seed deploy, compare Speed Insights p75 on `/screenshots/*` pilot sample vs poster baseline.
