# pSEO Benchmark CI Phase 1 — Weekly ForgeKit Matrix (Sep 2026)

**Shipped:** 2026-09-02  
**Plan:** [monetization-pseo-compounding-implementation.md](../todo/monetization-pseo-compounding-implementation.md) P3-E §2–§4 (partial)  
**Prior:** [pseo-benchmark-phase0.md](./pseo-benchmark-phase0.md)

## What shipped

| Item | Implementation |
|------|----------------|
| Corpus schema | `data/benchmark/urls-v1.json` — normalized v1 schema (3 URLs, defaults, providers) |
| Runs directory | `data/benchmark/runs/` — weekly artifacts committed by CI |
| Harness export | `packages/screenshot-benchmark/bench.mjs` exports `runOnce()`; optional `--corpus` CLI |
| Matrix runner | `scripts/pseo/run-benchmark-matrix.mjs` + `npm run pseo:bench-matrix` |
| Weekly CI | `.github/workflows/benchmark-ci.yml` — Mon 08:00 UTC, `workflow_dispatch` |
| Schema test | `scripts/pseo/benchmark-run-schema.test.mjs` in `pseo-ci.yml` |
| Invariant | CI never writes `data/pseo/competitors.json` — all competitors stay `pending` |

## GitHub secret (one-time setup)

| Secret | Maps to in workflow | Notes |
|--------|---------------------|-------|
| `FORGEKIT_BENCHMARK_API_KEY` | `FORGEKIT_API_KEY` | Dedicated benchmark key (not production admin) |

```bash
gh secret set FORGEKIT_BENCHMARK_API_KEY --body "fk_live_..."
```

Use a key with minimal credits scoped to screenshot jobs only.

## Verification

```bash
# Schema + corpus validation (no API key)
node scripts/pseo/benchmark-run-schema.test.mjs

# Local matrix (requires FORGEKIT_API_KEY)
FORGEKIT_API_KEY=... npm run pseo:bench-matrix -- \
  --corpus data/benchmark/urls-v1.json \
  --runs 1 \
  --providers forgekit \
  --output /tmp/bench-run.json

# Phase 0 guards still pass
npm run pseo:refresh-benchmarks
npx tsx --test src/lib/pseo/templates.benchmark.test.ts
node -e "const c=require('./data/pseo/competitors.json'); console.log([...new Set(c.map(x=>x.benchmarkSnapshot?.status))])"
# → ["pending"]

# Manual GHA dispatch
gh workflow run benchmark-ci.yml
```

## Deferred (Phase 2b)

See [pseo-benchmark-zero-touch.md](./pseo-benchmark-zero-touch.md) for auto-promote. Still open:
- `scripts/pseo/promote-benchmarks.mjs` — aggregate runs → `forgekit-latest.json`
- `scripts/pseo/benchmark-regression-gate.mjs` — 15% P95 WoW threshold (needs 2+ runs)
- `.github/workflows/benchmark-promote.yml` — monthly promote PR
- `BenchmarkTable` component, JSON-LD, `/benchmarks/screenshot-api`
- Competitor provider adapters (ScreenshotOne, etc.)
