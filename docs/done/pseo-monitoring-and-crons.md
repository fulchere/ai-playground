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
| JSON corpus refresh | `.github/workflows/pseo-refresh.yml` (monthly benchmarks, weekly screenshot metadata) |

## Env vars

- `GOOGLE_SERVICE_ACCOUNT_JSON` - inline JSON on Vercel; file path locally
- `GSC_SITE_URL=sc-domain:useforgekit.dev`
- `CRUX_API_KEY` - optional origin-level Core Web Vitals on `/dashboard/pseo`
- `CRON_SECRET` - protects `/api/cron/*`
- `INDEXNOW_KEY` - IndexNow verification

## Verification

```bash
# Loads CRON_SECRET from .env.local automatically
npm run cron:test -- pseo-gsc --prod
npm run cron:test -- pseo-gsc-inspect --prod
npm run cron:test -- email --prod
npm run cron:test -- pseo-indexnow --prod

# Or export manually before curl:
export $(grep '^CRON_SECRET=' .env.local | xargs)
curl -H "Authorization: Bearer $CRON_SECRET" https://useforgekit.dev/api/cron/pseo-gsc
```

## Notes

- Pilot gate indexation target (≥70%) will fail until Google crawls the new domain (weeks).
- Re-seed after quality-based `noindex` changes: `npm run pseo:seed`
