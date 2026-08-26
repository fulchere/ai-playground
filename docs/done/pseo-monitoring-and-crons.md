# pSEO Monitoring & Crons

**Completed:** 2026-08-26

## Shipped

| Item | Implementation |
|------|----------------|
| GSC dashboard | [src/lib/gsc/](../src/lib/gsc/), [src/lib/pseo/gsc-stats.ts](../src/lib/pseo/gsc-stats.ts), `/dashboard/pseo` |
| GSC CLI | `npm run pseo:gsc`, `scripts/pseo/pilot-gate.mjs` |
| Weekly GSC cron | `GET /api/cron/pseo-gsc` — Monday 08:00 UTC |
| DB benchmark refresh | `GET /api/cron/pseo-refresh` — Sunday 06:00 UTC |
| IndexNow | `INDEXNOW_KEY` env, rewrite `/:key.txt` → `/api/indexnow-key`, `npm run pseo:indexnow` |
| Vercel env sync | `npm run pseo:setup-vercel-env` |
| JSON corpus refresh | `.github/workflows/pseo-refresh.yml` (monthly benchmarks, weekly screenshot metadata) |

## Env vars

- `GOOGLE_SERVICE_ACCOUNT_JSON` — inline JSON on Vercel; file path locally
- `GSC_SITE_URL=sc-domain:useforgekit.dev`
- `CRON_SECRET` — protects `/api/cron/*`
- `INDEXNOW_KEY` — IndexNow verification

## Verification

```bash
npm run pseo:gsc
npm run pseo:indexnow
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/pseo-gsc
curl "http://localhost:3000/$INDEXNOW_KEY.txt"  # after dev server + env set
```

## Notes

- Pilot gate indexation target (≥70%) will fail until Google crawls the new domain (weeks).
- Re-seed after quality-based `noindex` changes: `npm run pseo:seed`
