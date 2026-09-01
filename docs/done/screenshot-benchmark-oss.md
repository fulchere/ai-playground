# Screenshot API benchmark (open source)

**Shipped:** 2026-09-01  
**Source:** HN Show monetization plan — reproducible latency claims for comparison pages

## What shipped

Open-source benchmark harness at [`packages/screenshot-benchmark/`](../../packages/screenshot-benchmark/):

- `bench.mjs` — measures TTFB (job creation), time-to-completed image URL (async poll), success rate
- Configurable runs, URL list, JSON output for CI artifacts
- ForgeKit as default provider; generic REST URL via env for competitor comparison

## Verify

```bash
cd packages/screenshot-benchmark && npm install
FORGEKIT_API_KEY=fk_live_... npm run bench -- --url https://example.com --runs 1
```

## Usage

Cited on pSEO comparison pages; fork to add providers. MIT license.

## Notes

- Requires a live ForgeKit API key for production benchmarks.
- Does not auto-publish results — run locally or in CI and commit artifacts as needed.
