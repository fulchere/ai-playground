# Benchmark substantiation — ScreenshotOne

**Provider slug:** `screenshotone`
**Last promoted:** 2026-09-03
**Corpus version:** v1
**Promote source:** automated weekly CI

## Claim published on site

- Comparison pages show ScreenshotOne P50 response time of **3472ms** (P95: 3889ms) when measured.
- Source: `data/pseo/competitors.json` → `screenshotone.benchmarkSnapshot` / `featureMatrix.api_response_ms`.

## Measurement method

| Field | Value |
|-------|-------|
| Harness | `@forgekit/screenshot-benchmark` (`provider=screenshotone`) |
| Corpus | `v1` (10 URLs) — same frozen URLs as ForgeKit |
| Runs per URL | 3 |
| Aggregation | Weighted median → P50; weighted P95 across URLs |
| Metric | End-to-end time to usable screenshot (sync POST /take until image body received) |
| Region | GitHub Actions `ubuntu-latest` egress |
| API endpoint | https://api.screenshotone.com/take |
| Weekly run files | `data/benchmark/runs/2026-W36.json` |

## Success / failure

- Sample runs: 30
- Sample URLs: 10
- Success rate: 100.0%

## Automated substantiation checks

- [x] Claim matches aggregated data (not single best run)
- [x] Methodology documents sync vs async API difference
- [x] No jitter or synthetic randomness in pipeline
- [x] Only `screenshotone` competitor row mutated on promote
