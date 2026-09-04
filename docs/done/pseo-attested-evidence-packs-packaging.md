# Done — Attested Evidence Packs packaging (Days 31–60)

**Shipped:** 2026-09-04  
**Plan:** [monetization-attested-evidence-packs.md](../todo/monetization-attested-evidence-packs.md) (Priority #1 / 10)

## What shipped

- `GET /api/v1/evidence-packs` — free list for API-key owner (cursor `before`, `limit`, `status`)
- Dashboard: `EvidencePacksPanel` + session routes for list / archive / certificate
- Certificate PDF: embedded verify QR (`qrcode` → pdf-lib), MAP dollar labels, multi-page overflow
- Retention purge: migration `binaries_purged_at`, cron `/api/cron/evidence-expiry` (daily 03:00 UTC), tombstones, archive **410**, cert regenerate, verify banner
- Docs playground Evidence Pack tab + pack poller; `?playground=evidence`; Postman collection
- Screenshot tool upsell CTA → docs playground (safe copy)
- Ops: [evidence-keys.md](../ops/evidence-keys.md), [evidence-retention.md](../ops/evidence-retention.md), [evidence-support-macro.md](../ops/evidence-support-macro.md), [evidence-margin-estimate.md](../ops/evidence-margin-estimate.md)
- Smoke script: `npm run evidence:smoke`
- NTP skew threshold raised to **2000ms** (serverless Date-header drift)

## Verification

- `npm run evidence:test`
- Prod JWKS live (`kid=fk-evidence-2026-09`)
- Full live pack smoke: **PASS** on useforgekit.dev (2026-09-04) after hosted Browserless + Ed25519 keys

## Still open (GTM / Days 61–90)

- Recruit ≥3 design partners; partner pack volume acceptance
- Stripe Evidence add-ons; counsel-reviewed `/evidence` SEO; WACZ spike
