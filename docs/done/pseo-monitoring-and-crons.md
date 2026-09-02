# pSEO Monitoring & Crons

**Completed:** 2026-08-26

## Shipped

| Item | Implementation |
|------|----------------|
| GSC dashboard | [src/lib/gsc/](../src/lib/gsc/), [src/lib/pseo/gsc-dashboard.ts](../src/lib/pseo/gsc-dashboard.ts), `/dashboard/pseo` |
| GSC extended metrics | Position buckets, date series, sitemaps, zero-impression pages, URL Inspection, queries/cannibalization, device/country, image search, hourly fresh, CrUX, path engagement |
| GSC persistence | `gsc_daily_snapshots`, `gsc_url_inspections` tables + `pseo_path_visits` RPC |
| GSC CLI | `npm run pseo:gsc`, `scripts/pseo/pilot-gate.mjs` |
| Daily GSC snapshot cron | `GET /api/cron/pseo-gsc` - 08:00 UTC daily |
| Daily URL Inspection cron | `GET /api/cron/pseo-gsc-inspect` - 07:00 UTC daily (300 URLs/day rotation) |
| DB benchmark refresh | `GET /api/cron/pseo-refresh` - Sunday 06:00 UTC |
| IndexNow | `INDEXNOW_KEY` env, rewrite `/:key.txt` → `/api/indexnow-key`, publish-batch ping, deploy cron `/api/cron/pseo-indexnow`, GHA [indexnow-deploy.yml](../../.github/workflows/indexnow-deploy.yml) |
| Vercel env sync | `npm run pseo:setup-vercel-env` |
| JSON corpus refresh | `.github/workflows/pseo-refresh.yml` (weekly screenshot metadata) |
| Weekly GSC regression CI | `.github/workflows/pseo-gsc-weekly.yml` (Mon 09:00 UTC), `npm run pseo:gsc-regression`, PR unit tests in `pseo-ci.yml` |
| Weekly benchmark CI | `.github/workflows/benchmark-ci.yml` (Mon 08:00 UTC), `npm run pseo:bench-matrix`, secret `FORGEKIT_BENCHMARK_API_KEY` |
| Benchmark zero-touch promote | Same workflow auto-commits `forgekit-latest.json`; [pseo-benchmark-zero-touch.md](./pseo-benchmark-zero-touch.md) |
| Weekly indexation log CI | `.github/workflows/pseo-weekly-log.yml` (Mon 09:30 UTC) |

## Env vars

- `GOOGLE_SERVICE_ACCOUNT_JSON` - inline JSON on Vercel; file path locally
- `GSC_SITE_URL=sc-domain:useforgekit.dev`
- `CRUX_API_KEY` - optional origin-level Core Web Vitals on `/dashboard/pseo`
- `CRON_SECRET` - protects `/api/cron/*`
- `INDEXNOW_KEY` - IndexNow verification
- `FORGEKIT_BENCHMARK_API_KEY` - GitHub Actions only; maps to `FORGEKIT_API_KEY` in benchmark-ci workflow

## Verification

```bash
# Loads CRON_SECRET from .env.local automatically
npm run cron:test -- pseo-gsc --prod
npm run cron:test -- pseo-gsc-inspect --prod
npm run cron:test -- email --prod
npm run cron:test -- pseo-indexnow --prod

# GSC regression gate (local; skips without GOOGLE_SERVICE_ACCOUNT_JSON)
npm run pseo:gsc-regression
npm run pseo:gsc-regression -- --require-live

# Benchmark schema (no API key)
node scripts/pseo/benchmark-run-schema.test.mjs

# Benchmark matrix (local; requires FORGEKIT_API_KEY)
FORGEKIT_API_KEY=... npm run pseo:bench-matrix -- \
  --corpus data/benchmark/urls-v1.json --runs 1 --providers forgekit --output /tmp/bench-run.json

# Unit tests (PR CI)
npx tsx --test src/lib/gsc/search-analytics.test.ts

# Or export manually before curl:
export $(grep '^CRON_SECRET=' .env.local | xargs)
curl -H "Authorization: Bearer $CRON_SECRET" https://useforgekit.dev/api/cron/pseo-gsc
```

## Weekly GSC regression CI

**Workflow:** `.github/workflows/pseo-gsc-weekly.yml` — runs every Monday 09:00 UTC (after daily `pseo-gsc` + `pseo-gsc-inspect` crons).

**GitHub repository secrets** (copy from Vercel production):

| Secret | Required | Notes |
|--------|----------|-------|
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Yes | Inline JSON service account (same as Vercel prod) |
| `GSC_SITE_URL` | No | Defaults to `sc-domain:useforgekit.dev` |
| `CRON_SECRET` | Optional | Enables CLI vs prod cron index-rate parity check (2pp tolerance) |

```bash
# One-time setup (requires gh CLI + repo admin)
gh secret set GOOGLE_SERVICE_ACCOUNT_JSON < /path/to/service-account.json
gh secret set GSC_SITE_URL --body "sc-domain:useforgekit.dev"
gh secret set CRON_SECRET --body "$(grep '^CRON_SECRET=' .env.local | cut -d= -f2-)"
```

**Behavior:**
- `scripts/pseo/gsc-regression-gate.mjs` runs `gsc-monitor.ts --ci` with DB-backed published counts (aligned with prod cron)
- Hard-fails on API errors, missing report fields, or CLI/cron index-rate divergence >2pp
- Does **not** fail on low pilot-gate index rate (expected during indexation ramp)
- Uploads `/tmp/gsc-regression-YYYY-MM-DD.json` as a workflow artifact

**PR CI:** `gsc-report-unit` job in `.github/workflows/pseo-ci.yml` runs `buildGscReport` unit tests (no secrets).

## Notes

- Pilot gate indexation target (≥70%) will fail until Google crawls the new domain (weeks).
- Re-seed after quality-based `noindex` changes: `npm run pseo:seed`
