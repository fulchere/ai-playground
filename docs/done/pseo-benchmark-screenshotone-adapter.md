# pSEO Benchmark ScreenshotOne Adapter (Sep 2026)

**Shipped:** 2026-09-03  
**Backlog:** [monetization-pseo-compounding-implementation.md](../todo/monetization-pseo-compounding-implementation.md) P3-E §3–§4  
**Prior:** [pseo-benchmark-corpus-v1.md](./pseo-benchmark-corpus-v1.md)

## What shipped

| Item | Implementation |
|------|----------------|
| Harness | `runScreenshotoneOnce` + `--provider screenshotone` in `packages/screenshot-benchmark/bench.mjs` |
| Corpus | `providers.screenshotone` (`enabled: true`, env `SCREENSHOTONE_ACCESS_KEY`) |
| Matrix | Multi-provider; **skips** when env missing (no job fail) |
| Promote | Measured ScreenshotOne → `competitors.json` (slug only) + substantiation |
| CI | `benchmark-ci.yml` lists `forgekit,screenshotone`; timeout 60m; commits competitors on promote |
| Copy | Methodology documents sync vs async metric; hub note |

## Zero-touch activation

```bash
gh secret set SCREENSHOTONE_ACCESS_KEY --body "..."
```

Until set, weekly CI skips ScreenshotOne and behaves ForgeKit-only. After set, next Monday runs both providers and promote writes `screenshotone` snapshot + `api_response_ms`.

## Cost (when live)

**10 URLs × 3 runs × 2 providers = 60** jobs/week.

## Metric definition

| Provider | Timed path |
|----------|------------|
| ForgeKit | Async create + poll until completed `resultUrl` |
| ScreenshotOne | Sync `POST /take` until image body received |

Same frozen corpus, viewport 1280×720, PNG.

## Verification

```bash
node packages/screenshot-benchmark/screenshotone.test.mjs
node scripts/pseo/benchmark-run-schema.test.mjs
node scripts/pseo/benchmark-promote.test.mjs
npm run pseo:bench-matrix -- --providers screenshotone --runs 1 --corpus data/benchmark/urls-v1.json --output /tmp/skip.json
# → skipped: missing_env (without key)
```

## Deferred

- Urlbox / ApiFlash adapters (same pattern)
- `urls-v2.json` after ≥50% impression index
