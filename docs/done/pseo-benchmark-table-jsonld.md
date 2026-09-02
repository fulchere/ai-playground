# pSEO BenchmarkTable + Dataset JSON-LD (Sep 2026)

**Shipped:** 2026-09-02  
**Plan:** P3-E E.7–E.8  
**Prior:** [pseo-benchmark-zero-touch.md](./pseo-benchmark-zero-touch.md)

## What shipped

| Item | Implementation |
|------|----------------|
| Latency helpers | `comparisonFeatureRows()`, `benchmarkLatencyRow()`, `getForgekitBenchmarkSnapshot()` |
| Live benchmark UI | `src/components/pseo/BenchmarkTable.tsx` on two-way comparison pages |
| Feature table | Latency row removed; features only |
| Dataset JSON-LD | `benchmarkDatasetSchema()` — ForgeKit-only distributions when measured |
| Tests | `templates.benchmark.test.ts` + `schema.benchmark.test.ts` in `pseo-ci.yml` |

## Behavior

- ForgeKit cells show measured P50/P95 from `forgekit-latest.json`
- Competitor cells stay “Pending measurement” until adapters exist
- Statistics prose only when **both** sides are measured (not yet)
- Three-way pages: no BenchmarkTable (disclaimer only)

## Verification

```bash
npx tsx --test src/lib/pseo/templates.benchmark.test.ts src/lib/seo/schema.benchmark.test.ts
npm run pseo:orphan-check
npm run build
# Confirm /comparisons/puppeteer-vs-forgekit has Live benchmark section + Dataset in source
```

## Deferred

- Competitor provider adapters → two-sided Dataset + statistics prose
- BenchmarkTable on three-way pages
- Hub shipped: [pseo-benchmark-hub.md](./pseo-benchmark-hub.md)