# Benchmark substantiation — ForgeKit

**Provider slug:** `forgekit`
**Last promoted:** 2026-09-02
**Corpus version:** v1
**Promote source:** automated weekly CI

## Claim published on site

- Comparison pages show ForgeKit P50 response time of **3001ms** (P95: 3818ms).
- Competitor latency remains **pending** until provider adapters ship.
- Source: `data/benchmark/forgekit-latest.json`.

## Measurement method

| Field | Value |
|-------|-------|
| Harness | `@forgekit/screenshot-benchmark` |
| Corpus | `v1` (3 URLs) |
| Runs per URL | 3 |
| Aggregation | Weighted median → P50; weighted P95 across URLs |
| Region | GitHub Actions `ubuntu-latest` egress |
| API endpoint | https://useforgekit.dev |
| Weekly run files | `data/benchmark/runs/2026-W36.json` |

## Success / failure

- Sample runs: 9
- Sample URLs: 3
- Success rate: 100.0%

## Automated substantiation checks

- [x] Claim matches aggregated data (not single best run)
- [x] Methodology page public at `/benchmarks/methodology`
- [x] No jitter or synthetic randomness in pipeline
- [x] Competitors unchanged (pending until adapters exist)

## Changes since last promote

| Metric | Previous | Current | Δ |
|--------|----------|---------|---|
| P50 | 3001ms | 3001ms | n/a |
| P95 | 3818ms | 3818ms | n/a |
