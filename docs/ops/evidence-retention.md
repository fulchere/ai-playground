# Evidence Pack retention & tombstones

## Tiers

`retention_days` on create: **7, 30, 90, 365, 2555** (default **30**).

On complete, `retained_until = completed_at + retention_days`.

## Purge cron

- Route: `GET /api/cron/evidence-expiry` (Bearer `CRON_SECRET`)
- Schedule: daily `0 3 * * *` UTC ([vercel.json](../../vercel.json))
- Worker: `purgeExpiredEvidencePacks` in `src/lib/evidence/expiry.ts`

For each due pack (`status=completed`, `retained_until < now`, `binaries_purged_at` null):

1. Upsert `evidence_tombstones` (pack_root, artifact hashes, TSR/OTS base64, key_id)
2. Delete R2 (and memory) objects under `r2_prefix`
3. Set `binaries_purged_at` — **keep** pack row + `manifest` jsonb

## After purge

| Surface | Behavior |
|---------|----------|
| `GET …/archive` | **410 Gone** |
| `GET …/certificate` | Regenerated from stored manifest |
| `/verify/{id}` | Signature check still runs; amber banner that binaries expired |

Tombstones are retained forever for verify-without-file / offline tooling.
