# Done — Attested Evidence Packs MVP (Days 0–30 foundations)

**Shipped:** 2026-09-04  
**Plan:** [monetization-attested-evidence-packs.md](../todo/monetization-attested-evidence-packs.md) (Priority #1 / 10)

## What shipped

- `POST /api/v1/evidence-packs` (async 202) — 10 credits / x402 `evidencePack`
- `GET /api/v1/evidence-packs/{id}` + `/archive` + `/certificate`
- Public `GET /verify/{id}` + JWKS `/.well-known/forgekit-evidence-keys.json`
- Capture: screenshot + PDF + DOM HTML + headers JSON + TLS summary
- Crypto: full SHA-256, JCS pack root, Ed25519 sign, RFC 3161 TSA (DigiCert + failover), OTS pending envelope
- ZIP pack layout + certificate PDF (disclaimer-heavy; ZIP is evidentiary object)
- Supabase migration `20260904120000_evidence_packs.sql`
- MCP tool `forgekit_evidence_pack`
- OpenAPI + catalog + x402 discovery entries
- Unit tests: `src/lib/evidence/evidence.test.ts`

## Honesty / non-goals respected

- No "court-admissible" / affidavit marketing
- Fail closed if RFC 3161 TSA fails (`EVIDENCE_TSA_MOCK=1` for tests only)
- Banned-phrase helper `assertAepCopySafe`

## Ops to finish locally

1. [x] Apply migration: `npm run db:push` — applied `20260904120000_evidence_packs.sql` on 2026-09-04
2. [ ] Set `EVIDENCE_ED25519_PRIVATE_KEY` + `EVIDENCE_ED25519_KEY_ID` in local + Vercel — generate via `node scripts/evidence/generate-ed25519-keys.mjs`
3. Optional: `EVIDENCE_TSA_URL` / `EVIDENCE_TSA_FAILOVER_URL` (default DigiCert needs no key)
4. Live smoke: create pack against `https://example.com` with Browserless + R2 configured

## Still open (Days 31–90)

- Dashboard UI, Stripe Evidence add-ons, design partners, WACZ forensic spike
- Counsel review of public `/evidence` marketing page before SEO launch
- Live acceptance criteria (P50 latency, openssl ts -verify on real DigiCert token)
