# pSEO Benchmark Phase 0 — Data Integrity (Sep 2026)

**Shipped:** 2026-09-02  
**Plan:** [monetization-pseo-compounding-implementation.md](../todo/monetization-pseo-compounding-implementation.md) step 0.20 + P3-E §1  
**Prior:** [pseo-indexation-p0-sprint.md](./pseo-indexation-p0-sprint.md) (jitter halted in cron)

## What shipped

| Item | Implementation |
|------|----------------|
| Stale jitter removed | All 12 `competitors.json` entries: `api_response_ms` deleted, `benchmarkSnapshot: { status: "pending" }` |
| Guard script | `scripts/pseo/refresh-benchmarks.mjs` — no jitter, no `lastVerified` bump |
| GHA refresh | Removed monthly `pseo:refresh-benchmarks` from `.github/workflows/pseo-refresh.yml` |
| Pending UI | `formatLatencyMs()` + updated `comparisonTableRows()` — shows "Pending measurement" |
| ForgeKit row | `forgekitFeatureRow()` reads optional `data/benchmark/forgekit-latest.json`; pending by default |
| Comparison UX | Pending benchmark omits `lastVerified` date; methodology disclaimer footer |
| Methodology page | `/benchmarks/methodology` |
| Corpus stub | `data/benchmark/urls-v1.json` (3 placeholder URLs) |
| Seed mapper | `mapComparisonPage()` — conditional `api_response_ms`, always emits `benchmark_snapshot` |
| Tests | `src/lib/pseo/templates.benchmark.test.ts` in `pseo-ci.yml` |

## Verification

```bash
# No fabricated latency in corpus
node -e "const c=require('./data/pseo/competitors.json'); console.log(c.filter(x=>x.featureMatrix?.api_response_ms!=null).length)"
# → 0

npm run pseo:refresh-benchmarks          # Benchmark guard: 0 competitors marked pending
npx tsx --test src/lib/pseo/templates.benchmark.test.ts   # 4 pass
npm run pseo:orphan-check                  # PASSED
npm run build                              # pass (includes /benchmarks/methodology)
```

## Deferred (P3-E follow-up)

See [pseo-benchmark-ci-phase1.md](./pseo-benchmark-ci-phase1.md) for Phase 1 (weekly CI). Still open:

- `scripts/pseo/promote-benchmarks.mjs` monthly promote
- `BenchmarkTable` component + `benchmarkDatasetSchema()` JSON-LD
- `/benchmarks/screenshot-api` landing page

## Ops

After first CI promote: run `npm run pseo:seed` to sync `page_data_points` with measured snapshots.
