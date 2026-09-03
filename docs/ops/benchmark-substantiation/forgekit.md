# Benchmark substantiation — ForgeKit

**Provider slug:** `forgekit`
**Last promoted:** 2026-09-03
**Corpus version:** v1
**Promote source:** automated weekly CI

## Claim published on site

- Comparison pages show ForgeKit P50 response time of **3414ms** (P95: 3460ms).
- Competitor latency is promoted only for adapters with live measured data (currently ScreenshotOne when CI has credentials).
- Source: `data/benchmark/forgekit-latest.json`.

## Measurement method

| Field | Value |
|-------|-------|
| Harness | `@forgekit/screenshot-benchmark` |
| Corpus | `v1` (10 URLs) |
| Runs per URL | 3 |
| Aggregation | Weighted median → P50; weighted P95 across URLs |
| Metric | End-to-end time to usable screenshot (async job create + poll) |
| Region | GitHub Actions `ubuntu-latest` egress |
| API endpoint | https://useforgekit.dev |
| Weekly run files | `data/benchmark/runs/2026-W36.json` |

## Success / failure

- Sample runs: 30
- Sample URLs: 10
- Success rate: 100.0%

## Automated substantiation checks

- [x] Claim matches aggregated data (not single best run)
- [x] Methodology page public at `/benchmarks/methodology`
- [x] No jitter or synthetic randomness in pipeline
- [x] Non-adapter competitors unchanged (pending)

## Changes since last promote

| Metric | Previous | Current | Δ |
|--------|----------|---------|---|
| P50 | 3001ms | 3414ms | 13.8% |
| P95 | 3818ms | 3460ms | -9.4% |
