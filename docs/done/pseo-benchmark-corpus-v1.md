# pSEO Benchmark Corpus v1 — 10 URLs (Sep 2026)

**Shipped:** 2026-09-03  
**Backlog:** [monetization-pseo-compounding-implementation.md](../todo/monetization-pseo-compounding-implementation.md) P3-E E.2  
**Prior:** [pseo-benchmark-hub.md](./pseo-benchmark-hub.md) (deferred corpus expansion)

## What shipped

| Item | Implementation |
|------|----------------|
| Corpus | `data/benchmark/urls-v1.json` expanded from 3 → **10** rights-cleared public URLs |
| Freeze | `frozenAt: 2026-09-03`; v1 locked at 10 URLs — further changes require `urls-v2.json` |
| Regression gate | Skips WoW P95 compare when `corpus.urlCount` changes (`corpus_changed`) |
| CI guard | `benchmark-ci.yml` asserts `urls-v1` has exactly 10 URLs |
| Copy | Methodology + hub pages state 10-URL corpus |

## URL list

| id | url |
|----|-----|
| `static-example` | https://example.com |
| `spa-hn` | https://news.ycombinator.com |
| `spa-github` | https://github.com |
| `marketing-vercel` | https://vercel.com |
| `docs-mdn` | https://developer.mozilla.org/en-US/ |
| `text-wikipedia` | https://en.wikipedia.org/wiki/Web_browser |
| `docs-nodejs` | https://nodejs.org/en |
| `spa-react` | https://react.dev |
| `static-w3` | https://www.w3.org/ |
| `marketing-stripe` | https://stripe.com |

## Cost

Weekly CI: **10 URLs × 3 runs = 30** ForgeKit jobs/week (was 9).

## Verification

```bash
jq '.urls | length' data/benchmark/urls-v1.json   # 10
node scripts/pseo/benchmark-run-schema.test.mjs
node scripts/pseo/benchmark-promote.test.mjs
FORGEKIT_API_KEY=... npm run pseo:bench-matrix -- \
  --corpus data/benchmark/urls-v1.json --runs 1 --providers forgekit --output /tmp/bench-v1-10.json
```

Local dry-run (2026-09-03): 10/10 URLs succeeded, successRate 1.0, p50≈3873ms.

## Zero-touch path

Next Monday `benchmark-ci` writes a 10-URL run artifact. Regression gate skips on `corpus_changed` vs the 3-URL `2026-W36` baseline, then auto-promote updates `forgekit-latest.json` with `sampleUrls: 10`.

## Deferred

- Urlbox / ApiFlash adapters — [pseo-benchmark-screenshotone-adapter.md](./pseo-benchmark-screenshotone-adapter.md) (ScreenshotOne shipped)
- `urls-v2.json` → 25 URLs after ≥50% impression index gate
