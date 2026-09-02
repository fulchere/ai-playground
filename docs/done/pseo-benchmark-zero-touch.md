# pSEO Benchmark Zero-Touch Automation (Sep 2026)

**Shipped:** 2026-09-02  
**Prior:** [pseo-benchmark-ci-phase1.md](./pseo-benchmark-ci-phase1.md)

## Zero-touch goal

No calendars, no PR merges, no manual CLI for ops data. Scheduled workflows run, commit, deploy; you only hear about failures.

## What shipped

| Automation | Schedule / trigger | Output |
|------------|-------------------|--------|
| Benchmark matrix + promote | Mon 08:00 UTC (`benchmark-ci.yml`) | `runs/`, `forgekit-latest.json`, substantiation doc |
| Regression gate (promote) | Same workflow; skips until 2+ runs | Blocks promote on >15% P95 WoW |
| Weekly indexation log | Mon 09:30 UTC (`pseo-weekly-log.yml`) | `docs/ops/indexation-log/YYYY-Www.md` |
| GSC sitemap resubmit | On Vercel prod deploy (`indexnow-deploy.yml`) | GSC sitemap refresh |
| Workflow failure notify | On failure (benchmark, GSC weekly, indexnow) | Email (if `RESEND_API_KEY`) or GitHub issue |

## Scripts

```bash
npm run pseo:promote-benchmarks   # aggregate runs → forgekit-latest.json
npm run pseo:benchmark-gate       # P95 regression gate
npm run pseo:submit-sitemap       # GSC sitemap resubmit
npm run pseo:weekly-log -- --output docs/ops/indexation-log/2026-W36.md
```

## Invariants

- `competitors.json` never mutated by promote (ForgeKit-only until adapters exist)
- Comparison pages: ForgeKit measured vs competitor pending
- No `pseo:seed` required for public pages (JSON at build time)

## Optional secrets (failure alerts)

| Secret | Purpose |
|--------|---------|
| `RESEND_API_KEY` | Email on workflow failure (else GitHub issue) |
| `PSEO_OPS_EMAIL` | Alert recipient |
| `SUPABASE_SERVICE_ROLE_KEY` | Richer weekly log from DB |

## Verification

```bash
node scripts/pseo/benchmark-promote.test.mjs
npm run pseo:promote-benchmarks -- --runs-dir data/benchmark/runs --weeks 1 --min-runs 1 --dry-run
npm run pseo:refresh-benchmarks
npx tsx --test src/lib/pseo/templates.benchmark.test.ts
npm run build
```

## Deferred

- Competitor provider adapters
- Quarterly prune auto-execute (gate ≥70%)
- `/benchmarks/screenshot-api` hub; three-way BenchmarkTable — see [pseo-benchmark-table-jsonld.md](./pseo-benchmark-table-jsonld.md)