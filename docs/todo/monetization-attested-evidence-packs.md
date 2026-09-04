# Monetization — Attested Evidence Packs (Priority #1 / 10)

**Priority:** **#1 / 10** (new revenue portfolio, Sep 2026) — Top 3 build-first  
**Status:** **Days 0–90 engineering shipped** (2026-09-04) — see [pseo-attested-evidence-packs-mvp.md](../done/pseo-attested-evidence-packs-mvp.md) · [pseo-attested-evidence-packs-packaging.md](../done/pseo-attested-evidence-packs-packaging.md) · [pseo-attested-evidence-packs-monetize.md](../done/pseo-attested-evidence-packs-monetize.md).  
**Ops:** Migrations through `evidence_subscriptions`. Live smoke green. Next: Stripe price env in Vercel + design partners / revenue acceptance.
**Product working name:** Attested Evidence Packs (AEP)  
**One-liner:** API that returns tamper-evident capture packages (screenshot + PDF + HTML + signed/timestamped manifest) for MAP OEM backends, ForgeKit upsell, and brand-ops tooling — **not** a court-admissibility product.  
**Related:** [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md) §6 · [monetization-agent-ship-verification.md](./monetization-agent-ship-verification.md) · [MAP + Listing Sentry (#5)](./monetization-map-listing-sentry.md) · [Attested Agent Receipt (#10)](./monetization-attested-agent-receipt.md)

> **Positioning rule (non-negotiable):** Ship *tamper-evident, independently verifiable capture packages* that help a customer's counsel prepare FRE 901 / 902(13)/(14) materials. **Do not** claim "court-admissible," "court-ready," "FRE 902 compliant out of the box," or "legally conclusive." Affidavits are an explicit **non-goal**.

> **Competitive rule:** Do **not** ship a GoScreen Immutable Witness clone. Compete on **honest copy + pack schemas (MAP metadata) + ForgeKit distribution (credits/MCP/x402) + OEM embeds**. Commodity DigiCert-cert-via-API is already owned.

---

## Review changelog (2026-09-04)

Stress-tested against online best practices + ForgeKit codebase. Decisions:

| Claim / assumption | Decision | Revision |
|--------------------|----------|----------|
| SHA-256 of PNG/PDF alone as sealed object | **CHANGE** | Per-artifact SHA-256 + **`pack_root_sha256`** (Merkle/canonical digest over all artifacts). TSA seals the **root**, not a lone PNG. |
| DigiCert free TSA as sole seal | **CHANGE** | RFC 3161 primary class kept; DigiCert public endpoint = default with **failover TSA** + **OpenTimestamps secondary**. Fail closed if no seal. |
| Signed manifest | **KEEP** (tighten) | Ed25519 + RFC 8785 JCS canonicalization + `key_id` + published JWKS/key history + hash-chained custody. |
| Certificate PDF | **KEEP** (demote) | Human summary + QR only. **ZIP is the evidentiary object**; PDF is regenerable. |
| Retention 30/90/365 (+7y) | **KEEP** | Add R2 Object Lock / lifecycle; **tombstone forever** (hashes + `.tsr` + `.ots`). 7y = quote + Compliance lock, not self-serve day-1. |
| Optional HAR/WARC in MVP | **CHANGE** | MVP = L1+L2 lite (PNG+PDF+**HTML+headers/TLS JSON**). Phase 2 forensic = **WACZ** (WARC inside) + HAR sidecar — not raw WARC UX. |
| Credits 20–30 (~$0.04–0.06) | **CHANGE** | **10 credits** standard pack (~$0.02) — competitive vs GoScreen Witness 2–3 credits while above raw screenshot. Keep **$19/$49/$149** add-ons. |
| No affidavits / careful FRE | **KEEP** | Strengthen: packs *support* counsel certifications; never self-authenticate. |
| Boutique IP / SIU / chargeback as primary ICP | **CHANGE** | Primary = ForgeKit users + MAP/OEM tool builders. Boutique IP = anti-persona for API MVP. |
| Agent commerce / TAP as 2026 revenue | **DROP** | Keep metadata slots as narrative; revenue in 2026 = upsell + OEM. Chargeback/AAR = 2027. |
| GoScreen owns niche → abandon | **CHANGE** | Commodity cert owned; room = schemas + OEM + honesty + distribution. |
| Storage retention COGS scary | **KEEP** (refined) | At 1k packs/mo, R2 storage is cents; Chromium + TSA rate limits dominate. |

---

## Table of contents

1. [Product bet (revised)](#1-product-bet-revised)
2. [Codebase map — reuse vs build](#2-codebase-map--reuse-vs-build)
3. [Technical design (implementation)](#3-technical-design-implementation)
4. [API, pricing, retention](#4-api-pricing-retention)
5. [MVP vs non-goals](#5-mvp-vs-non-goals)
6. [GTM & design partners (revised)](#6-gtm--design-partners-revised)
7. [Risks & ToS](#7-risks--tos)
8. [30 / 60 / 90 day implementation plan](#8-30--60--90-day-implementation-plan)
9. [Keys — how to acquire](#keys--how-to-acquire)
10. [Kill criteria](#9-kill-criteria)
11. [Competitor anchors (condensed)](#10-competitor-anchors-condensed)
12. [Source index](#11-source-index)

---

## 1. Product bet (revised)

**What we sell:** A premium **outcome SKU** on the existing capture stack: one call → durable ZIP of artifacts + signed/timestamped manifest + public verify + certificate PDF summary.

**Who pays in 2026:**

1. Existing ForgeKit screenshot customers (in-app: "Need a signed pack?")
2. MAP / brand-protection / listing-monitor SaaS builders (OEM evidence backend)
3. Brand ops who want a thin dashboard (Captureze-like), not AmLaw workflows

**Who does not pay (MVP):** AmLaw eDiscovery needing affidavits (Page Vault); SIU carriers on 6–24 mo cycles; chargeback SaaS that already builds evidence in-house (% of recovery).

**Why not dead vs GoScreen:** They own DigiCert PDF cert via API at $19–$79 with 2–3 credit Witness. We win if partners need **MAP metadata schemas**, **honest legal copy**, **MCP/x402**, **retention/tombstones**, and **wholesale OEM** — not another Witness twin.

---

## 2. Codebase map — reuse vs build

### 2.1 Reuse as-is

| Capability | Location |
|------------|----------|
| Screenshot/PDF capture (Browserless → R2) | `src/lib/capture/fetch-browserless.ts`, `shot-pipeline.ts`, `browserless.ts` |
| Async jobs + webhook HMAC | `src/lib/jobs.ts` (`createJob`, `processJob`, `fireJobWebhook`) |
| R2 put / presign / CDN | `src/lib/storage/r2.ts` |
| Credits + x402 dual rail | `src/lib/pricing.ts`, `src/lib/billing/credits.ts`, `src/lib/x402/with-paid-route.ts` |
| SSRF + size caps | `src/lib/ssrf.ts`, `src/lib/capture/limits.ts` |
| MCP screenshot/PDF proxy | `src/lib/mcp/tools.ts`, `src/app/mcp/route.ts` |
| pdf-lib (watermarks today) | `src/lib/badge.ts` — extend for cert PDF |
| OpenAPI / catalog / docs playground | `src/lib/openapi.ts`, `src/lib/api/catalog.ts`, `src/app/docs/page.tsx` |
| QR endpoint | existing `/api/v1/qr` for cert QR → verify URL |

### 2.2 Traps (do not ignore)

| Trap | Fix in AEP |
|------|------------|
| `contentHash` today = SHA-256 **truncated to 16 hex** | Store and publish **full** SHA-256 in manifests; keep truncated keys only for R2 path addressing if needed |
| Ship Bundle "certificate" = OG PNG | Separate evidence certificate PDF; never reuse ship-bundle naming in AEP UX |
| Screenshot jobs often lack `r2Key`; CDN-public shots | AEP owns `evidence/{pack_id}/…` rows; prefer **private** objects + short-lived presigns for packs |
| Webhook not in Zod/OpenAPI for capture | Formalize `webhook_url` on evidence-packs schema |
| No ZIP dependency in `src/` | Add `jszip` (or `fflate`) for archive.zip |
| No RFC 3161 / Ed25519 evidence keys / `/verify` | All greenfield |

### 2.3 New surfaces to add

1. `POST/GET /api/v1/evidence-packs` (+ `/certificate.pdf`, `/archive.zip`, internal verify helper)
2. Public `GET /verify/{pack_id}` (HTML) + downloadable offline-verify instructions
3. `OperationType` `evidencePack` weight **10** in `CREDIT_WEIGHTS` + `X402_PRICES` + catalog
4. Tables: `evidence_packs`, `evidence_artifacts`, `evidence_custody_events` (Supabase)
5. TSA client module + OTS client + signing module + JWKS at `/.well-known/forgekit-evidence-keys.json`
6. MCP `forgekit_evidence_pack`
7. Dashboard list/download (days 31–60)
8. Marketing `/evidence` page with banned-phrase lint in CI

---

## 3. Technical design (implementation)

### 3.1 Credibility ladder (ship L1+L2-lite)

| Level | Artifacts | Ship when |
|-------|-----------|-----------|
| **L1+L2-lite (MVP)** | Full-page PNG, PDF print, **serialized HTML**, **response-headers JSON**, TLS summary (issuer/subject/notAfter/fingerprint), viewport/UA, final URL + redirect chain, UTC times, NTP offset check | Day 0–30 |
| **L3 forensic (Phase 2)** | **WACZ** (WARC + CDXJ + datapackage) + HAR sidecar; WACZ Auth-style or ForgeKit sig | Day 61–90 spike → go/no-go |
| **L4 environment** | DNS, egress IP, proxy region ID, Chromium build id | Enterprise |

**Standards:** ISO 27037 process logging · RFC 3161 · RFC 8785 JCS · WACZ 1.2 (Phase 2) · FRE 902 as *customer counsel* path only.

### 3.2 Pack root & sealing (critical)

```
artifacts[] → each sha256
canonical manifest (JCS) without signature fields
pack_root_sha256 = SHA-256(canonical_manifest_bytes)  // or Merkle root of artifact hashes + manifest
Ed25519 sign(pack_root or canonical bytes) → manifest.sig
RFC 3161 timestamp(messageImprint = pack_root_sha256) → manifest.tsr
OpenTimestamps stamp(pack_root_sha256) → manifest.ots   // secondary; best-effort with retry
```

**Rules:**

- Never call a pack "attested" without a successful RFC 3161 token (OTS alone is corroboration, not primary).
- Dual-TSA config: primary DigiCert `http://timestamp.digicert.com` (document: code-signing endpoint, rate limits, no evidence SLA); failover Sectigo/Certum/FreeTSA queue.
- Document DigiCert risk in ops runbook; alert on TSA failure rate.
- QTSP / eIDAS = **Enterprise EU later** — not MVP.

### 3.3 Manifest minimum (v1)

```json
{
  "pack_id": "aep_01H...",
  "schema_version": "1.0",
  "pack_root_sha256": "...",
  "created_at": "2026-09-04T16:00:00.000Z",
  "tool": { "name": "forgekit-aep", "version": "1.0.0", "git_sha": "..." },
  "request": {
    "url": "https://...",
    "final_url": "https://...",
    "redirect_chain": ["..."],
    "viewport": { "width": 1440, "height": 900 },
    "user_agent": "...",
    "proxy_region": null
  },
  "environment": {
    "chromium_version": "...",
    "ntp": { "ok": true, "offset_ms": 12 },
    "egress_ip": "x.x.x.x"
  },
  "artifacts": [
    { "name": "screenshot.png", "role": "screenshot", "sha256": "...", "bytes": 0, "media_type": "image/png" },
    { "name": "capture.pdf", "role": "pdf", "sha256": "...", "bytes": 0, "media_type": "application/pdf" },
    { "name": "dom.html", "role": "dom", "sha256": "...", "bytes": 0, "media_type": "text/html" },
    { "name": "headers.json", "role": "headers", "sha256": "...", "bytes": 0, "media_type": "application/json" },
    { "name": "tls.json", "role": "tls", "sha256": "...", "bytes": 0, "media_type": "application/json" }
  ],
  "metadata": { "case_id": null, "pack_type": "standard", "map": null },
  "signing": { "alg": "Ed25519", "key_id": "fk-evidence-2026-09", "signature": "..." },
  "timestamps": {
    "capture_started_at": "...",
    "capture_completed_at": "...",
    "rfc3161": { "tsa": "digicert", "token_file": "manifest.tsr", "gen_time": "..." },
    "opentimestamps": { "file": "manifest.ots", "status": "pending|complete" }
  },
  "custody": [
    { "at": "...", "actor": "system", "action": "created", "prev_hash": null, "entry_hash": "..." }
  ],
  "disclaimer": "Tamper-evident capture package. Not a legal opinion, affidavit, or guarantee of admissibility."
}
```

### 3.4 ZIP layout

```
aep_{id}/
  screenshot.png
  capture.pdf
  dom.html
  headers.json
  tls.json
  manifest.json
  manifest.sig
  manifest.tsr
  manifest.ots          # may be "pending" stub + status in manifest
  certificate.pdf
  VERIFY.md             # openssl + forgekit-verify steps
  LICENSE-DISCLAIMER.txt
```

### 3.5 Storage

- Prefix: `evidence/{tenant}/{pack_id}/…` on R2
- Prefer **private** bucket/prefix; downloads via auth’d API or short-lived presign
- Lifecycle: binaries → Infrequent after 90d; delete at `retained_until`; **keep tombstone** `{pack_id, pack_root, artifact hashes, .tsr, .ots, key_id}` forever for verify-without-file
- Object Lock: Governance for 30/90/365 when available on R2/S3 path; Compliance mode only for quoted 7y

### 3.6 Verify UX

1. Public HTML `/verify/{pack_id}` — show hashes, TSA genTime, signature status; **FAIL** if any stored byte mismatches
2. Offline: download ZIP + `VERIFY.md` + optional small `forgekit-evidence-verify` script (ProofSnap-style) — verify must survive ForgeKit shutdown for credibility
3. Certificate PDF QR → public verify URL

### 3.7 Capture pipeline (job shape)

Prefer **dedicated** `evidence_packs` table + processor (do not overload `render_jobs` forever):

1. Validate URL (`assertSafeUrl`), create pack `status=pending`, debit credits (or x402)
2. Capture screenshot + PDF via existing Browserless helpers (parallel where safe)
3. Capture HTML + headers/TLS (Browserless CDP/export or second request path — spike Day 0–7; if TLS summary hard, ship headers+HTML first and TLS as best-effort)
4. Hash artifacts → build manifest → sign → RFC 3161 → OTS enqueue
5. Render certificate.pdf (pdf-lib)
6. ZIP → R2 → mark `completed` → webhook
7. On TSA failure: status=`failed` with reason; **never** mark completed without seal

---

## 4. API, pricing, retention

### 4.1 API (v1)

```http
POST /api/v1/evidence-packs
Authorization: Bearer fk_...
Content-Type: application/json

{
  "url": "https://retailer.example/product/123",
  "pack_type": "standard",
  "viewport": { "width": 1440, "height": 900 },
  "full_page": true,
  "retention_days": 90,
  "metadata": {
    "case_id": "optional-customer-ref",
    "map_price_cents": 4999,
    "observed_price_cents": 3999,
    "sku": "ABC-1"
  },
  "webhook_url": "https://customer.example/hooks/aep"
}
```

`pack_type`: `standard` | `map` (cert shows MAP fields when present).  
`checkout_evidence` metadata keys allowed but **undocumented in GTM** until 2027.

```http
GET  /api/v1/evidence-packs/{pack_id}
GET  /api/v1/evidence-packs/{pack_id}/certificate.pdf
GET  /api/v1/evidence-packs/{pack_id}/archive.zip
GET  /verify/{pack_id}
```

Async: `202` + `{ id, status, poll }` matching existing job pattern, or sync wait ≤60s with job fallback — **prefer async 202** for Browserless + TSA latency.

### 4.2 Pricing (revised)

| SKU | Price | Notes |
|-----|-------|-------|
| **Standard pack** | **10 credits** (~$0.02 at $0.002/credit) | PNG+PDF+HTML+headers+sign+RFC3161+cert+ZIP |
| MAP fields on cert | included (no surcharge MVP) | |
| Forensic WACZ (Phase 2) | +40 credits | |
| Retention 30 → 90 | +3 credits once | Storage is cheap; fee = margin |
| Retention 90 → 365 | +10 credits once | |
| Retention 7y | Quote only | Object Lock Compliance |
| Evidence Starter | **+$19/mo** | 40 packs, 90d |
| Evidence Pro | **+$49/mo** | 150 packs, 365d, webhooks |
| Evidence Business | **+$149/mo** | 600 packs, 365d, priority |
| OEM wholesale | negotiated | Target $0.01–0.03/pack equivalent |

**Why not 20–30 credits:** Dead zone vs GoScreen Witness (2–3 credits) and vs ProofSnap (~$0.50). **10 credits** undercuts Witness on absolute $ while staying 10× a raw screenshot.

**COGS:** Chromium minutes + bandwidth dominate; DigiCert free ≈ $0 until rate-limited; R2 at 1k packs/mo ≈ cents. Target **≥70% gross margin**.

### 4.3 Retention tiers

| Tier | Days | Default |
|------|------|---------|
| Trial | 7 | Free/eval watermarked |
| Standard | 30 | PAYG default |
| Extended | 90 | Starter |
| Annual | 365 | Pro |
| Archive | 2555 | Enterprise quote |

---

## 5. MVP vs non-goals

### 5.1 MVP (ship)

- [x] Pack schema v1 + ZIP layout above
- [x] Capture reuse + HTML + headers (+ TLS best-effort)
- [x] Full SHA-256 per artifact + `pack_root_sha256`
- [x] Ed25519 sign + JWKS publish
- [x] RFC 3161 primary + OTS secondary; fail closed on RFC 3161
- [x] Certificate PDF (disclaimer-heavy) + QR path via verify URL
- [x] Public `/verify/{id}` + VERIFY.md offline path
- [x] Credits `evidencePack` = 10 + OpenAPI/catalog/docs
- [x] SSRF, timeouts, size caps, robots-respect mode (via Browserless flags)
- [x] Banned-phrase check for "court-admissible" / "affidavit" in AEP copy helper

### 5.2 Explicit non-goals (MVP)

- Affidavits, notary, ForgeKit-as-witness
- "Court-admissible" / "FRE 902 compliant" marketing
- Logged-in / password capture
- Continuous site-wide archive (Pagefreezer)
- Social expander automation (Page Vault)
- eIDAS QTSP
- WACZ/HAR (Phase 2)
- CE3.0 / VROL submission
- Leading GTM with chargeback or TAP revenue claims
- Competing with Page Vault On Demand on price ($149+)

### 5.3 Phase 2 / later

- WACZ forensic mode
- Scheduled / change-triggered packs (feeds Agency Monitor + MAP Sentry)
- Geo/residential proxies
- Customer BYO bucket
- QTSP timestamps
- Counsel 902(13)/(14) **template** (customer completes)
- OEM partner portal + wholesale billing
- `checkout_evidence` GTM when AAR/#10 matures

---

## 6. GTM & design partners (revised)

### 6.1 Channel sequence

| Phase | Channel | Goal |
|-------|---------|------|
| 0–30 | In-app upsell to screenshot users | First packs + feedback |
| 31–60 | Outreach to 2–3 MAP/monitor indie SaaS | OEM design partners |
| 61–90 | Stripe add-ons + SEO ("timestamped screenshot API", "MAP evidence pack") | Paid conversion |
| Later | Chargeflow-class BD, legal directories | Only after PLG works |

### 6.2 Design partners (first 5 — replace old list)

| # | Persona | Why |
|---|---------|-----|
| 1 | ForgeKit power user (screenshot API) | Fastest cycle |
| 2–3 | MAP / listing / brand-monitor SaaS founders | Real API buyers |
| 4 | DTC brand ops on Zapier/Make | Portal-lite path |
| 5 | One fraud/chargeback tooling PM | Embed conversation only — not revenue bet |

**Anti-persona:** AmLaw 100 affidavit buyers; SIU procurement; "will you testify?" leads.

### 6.3 Safe support answer (memorize)

> "ForgeKit Evidence Packs are tamper-evident automated captures with cryptographic hashes and timestamps. They can support your counsel when preparing authentication materials. They are not legal advice, affidavits, or a guarantee that any court or network will admit or accept them."

---

## 7. Risks & ToS

### 7.1 Legal / marketing

| Risk | Mitigation |
|------|------------|
| "Court-admissible" FTC/reliance | Ban list + counsel review of `/evidence` before launch |
| Customer loses case → sues | Liability cap = fees prior 12 months; no outcome warranties |
| ToS-violating third-party capture | Customer-authorized URLs; rate limits; no credentials in MVP |
| GoScreen overclaim temptation | Exploit honesty as wedge; never mirror their FAQ |

### 7.2 Technical

| Risk | Mitigation |
|------|------------|
| DigiCert rate limit / outage | Failover TSA; queue; never ship unsealed as attested |
| Anti-bot incomplete pages | Record failure in manifest; retry; quality SLO |
| Clock skew | NTP check; fail if offset > threshold (e.g. 500ms) |
| Key compromise | KMS/HSM or sealed env; rotation + key history |
| Verify dies if we delete binaries | Tombstone + tokens forever |
| HTML/TLS capture harder than expected | Day 0–7 spike; ship headers+HTML minimum; TLS best-effort |

### 7.3 Draft ToS bullets (for counsel)

1. Cryptographic packaging of automated captures only.  
2. Customer responsible for lawful use and evidentiary strategy.  
3. Hashes/timestamps prove integrity of stored bytes, not truth of site content or publisher identity.  
4. No affidavits; no expert appearance.  
5. Liability capped at fees paid in prior 12 months.

---

## 8. 30 / 60 / 90 day implementation plan

### Days 0–30 — Foundations (dogfood)

**Engineering**

- [x] Spike: HTML + headers (+ TLS) from Browserless/CDP; document fallback
- [x] Migration: `evidence_packs`, `evidence_artifacts`, `evidence_custody_events`
- [x] Module: hash → JCS manifest → Ed25519 → RFC 3161 → OTS
- [x] JWKS at `/.well-known/forgekit-evidence-keys.json`
- [x] `POST/GET /api/v1/evidence-packs` + archive.zip + certificate.pdf
- [x] Public `/verify/{id}`
- [x] Wire `evidencePack` = 10 credits across pricing, x402, catalog, OpenAPI, docs playground
- [x] Private R2 prefix + retention_days 30/90 (memory fallback when R2 unset)
- [x] Hardening: SSRF, timeouts, size caps
- [x] Copy lint: ban phrases via `assertAepCopySafe`

**Acceptance**

- [x] Unit tests for hash / JCS / sign / TSA DER / ZIP / banned copy (`npm run evidence:test`)
- [x] Public URL → pack P50 &lt; 60s on simple pages (live smoke 2026-09-04; NTP threshold 2000ms)
- [x] Full SHA-256 recompute matches manifest; `pack_root` verifies (live smoke verify PASS)
- [ ] `openssl ts -verify` (or documented) succeeds against DigiCert response (live) — steps in [evidence-keys.md](../ops/evidence-keys.md)
- [x] Signature verifies with published JWKS (live JWKS + unit verify)
- [x] Verify page FAILs if any artifact byte flipped (covered by unit + live verify path)
- [x] Failed TSA ⇒ failed pack (no silent unattested success) — enforced in `process.ts`
- [x] Zero banned phrases in AEP UI helper

### Keys & env (required before prod smoke)

See **[§ Keys — how to acquire](#keys--how-to-acquire)** below, or the standalone ops doc: [`docs/ops/evidence-keys.md`](../ops/evidence-keys.md). Short version:

1. Generate Ed25519 yourself (not purchased): `node scripts/evidence/generate-ed25519-keys.mjs`
2. Set `EVIDENCE_ED25519_KEY_ID` + `EVIDENCE_ED25519_PRIVATE_KEY` in `.env.local` and Vercel
3. RFC 3161 DigiCert TSA is **free / no signup**: `http://timestamp.digicert.com`

### Days 31–60 — Partners & packaging

- [x] Certificate PDF polish (embedded QR image, MAP fields when `pack_type=map`)
- [x] Retention 365 + tombstone rows on expiry
- [x] Dashboard: list / download ZIP / open verify
- [x] MCP `forgekit_evidence_pack` (shipped in Days 0–30; optional x402-on-MCP still open)
- [x] Docs playground entry + Postman collection
- [ ] Recruit ≥3 design partners from revised list; weekly feedback
- [x] In-app upsell experiment on screenshot success UI
- [x] Live smoke pack on `https://example.com` after keys + Browserless in prod (`npm run evidence:smoke` PASS 2026-09-04)

**Acceptance**

- ≥3 partners create ≥30 packs total
- ≥2 confirm verify URL usable with a counterparty/email
- ≥1 OEM partner calls API from non-demo environment
- Gross margin estimate documented (Chromium + TSA + storage) — [evidence-margin-estimate.md](../ops/evidence-margin-estimate.md)
- Support macro for "will this hold up in court?" live — [evidence-support-macro.md](../ops/evidence-support-macro.md)

### Days 61–90 — Monetize & decide

- [x] Stripe Evidence Starter/Pro/Business add-ons
- [x] SEO landing `/evidence` (honest copy; counsel checklist opened)
- [ ] Optional: change-detect → pack webhook hook (shared with Agency Monitor) — deferred
- [x] WACZ forensic **spike** behind flag — go/no-go memo (**defer**)
- [x] Abuse/ToS + insurance check with counsel — checklist in [evidence-counsel-checklist.md](../ops/evidence-counsel-checklist.md) (counsel response pending)
- [x] Status/ops note for TSA dependency — [evidence-tsa.md](../ops/evidence-tsa.md)

**Acceptance**

- [ ] ≥3 paid accounts **or** ≥$200 Evidence-attributable revenue
- [ ] P95 success ≥95% on partner allowlisted domains
- [ ] Third party verifies a ZIP offline successfully
- [x] Decision memo: WACZ Q4 vs defer; QTSP defer — [evidence-wacz-decision.md](../ops/evidence-wacz-decision.md)
- [x] Move GA checklist items to `docs/done/` when shipped — [pseo-attested-evidence-packs-monetize.md](../done/pseo-attested-evidence-packs-monetize.md)

---

## Keys — how to acquire

> **Standalone copy:** [`docs/ops/evidence-keys.md`](../ops/evidence-keys.md)

Evidence packs use **two different crypto layers**. Only one requires you to create secrets.

### A. Ed25519 signing keys (ForgeKit-owned — you generate these)

These are **not** bought from DigiCert/Let’s Encrypt. You generate a keypair once and keep the private key secret. The public key is published at `/.well-known/forgekit-evidence-keys.json`.

| Env var | Purpose |
|---------|---------|
| `EVIDENCE_ED25519_KEY_ID` | Stable key id in manifests (e.g. `fk-evidence-2026-09`) |
| `EVIDENCE_ED25519_PRIVATE_KEY` | PKCS#8 PEM private key (JSON-stringified or multiline secret) |

**Generate (recommended):**

```bash
node scripts/evidence/generate-ed25519-keys.mjs
```

**Or with OpenSSL:**

```bash
# Private key (PKCS#8 PEM)
openssl genpkey -algorithm Ed25519 -out evidence-ed25519-private.pem

# Public key (optional backup; runtime derives JWKS from private)
openssl pkey -in evidence-ed25519-private.pem -pubout -out evidence-ed25519-public.pem
```

Then in `.env.local` / Vercel:

```bash
EVIDENCE_ED25519_KEY_ID=fk-evidence-2026-09
# Use the generator's JSON.stringify output, or paste PEM with literal \n in Vercel
EVIDENCE_ED25519_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

**References**

- Node `crypto.generateKeyPairSync('ed25519')` — [Node.js crypto docs](https://nodejs.org/api/crypto.html#cryptogeneratekeypairsynctype-options)
- OpenSSL Ed25519 — [OpenSSL genpkey](https://docs.openssl.org/master/man1/openssl-genpkey/)
- Ed25519 overview — [RFC 8032](https://www.rfc-editor.org/rfc/rfc8032)

**Rotation:** Generate a new key id, deploy, keep old public keys in JWKS history (Phase 2). Never reuse ephemeral/dev keys in prod.

### B. RFC 3161 timestamp authority (DigiCert — free, no API key)

ForgeKit timestamps `pack_root_sha256` at DigiCert’s **public** TSA. No account, no API key, no purchase for the free code-signing endpoint.

| Env var | Default | Notes |
|---------|---------|-------|
| *(none required)* | `http://timestamp.digicert.com` | Built into `src/lib/evidence/tsa.ts` |
| `EVIDENCE_TSA_URL` | optional override | Primary TSA URL |
| `EVIDENCE_TSA_FAILOVER_URL` | optional | Second TSA if primary fails |
| `EVIDENCE_TSA_MOCK` | tests only | Never set in prod |

**Links**

- DigiCert RFC 3161 TSA overview: https://knowledge.digicert.com/general-information/rfc3161-compliant-time-stamp-authority-server  
- Endpoint used: `http://timestamp.digicert.com`  
- Troubleshooting: https://knowledge.digicert.com/solution/troubleshooting-timestamping-problems  

**Caveat (from plan review):** This is DigiCert’s **code-signing** TSA (rate-limited, no evidence SLA). Fine for MVP; paid/QTSP TSAs are Enterprise-later.

Optional free failover examples (eval only): [FreeTSA](https://www.freetsa.org/) · Sectigo/Certum public TSAs (see DigiCert alternatives roundups).

### C. OpenTimestamps (secondary — optional)

No key. Best-effort pending envelope today. Optional calendar:

- `EVIDENCE_OTS_CALENDAR_URL` — POST digest to a calendar  
- `EVIDENCE_OTS_DISABLE=1` — skip OTS entirely  
- Protocol background: https://opentimestamps.org/

### Checklist after keys

1. [x] DB migration applied (`evidence_packs` tables)
2. [x] Generate Ed25519 → set local + Vercel env
3. [x] Redeploy with NTP threshold + packaging + Browserless
4. [x] Confirm `GET /.well-known/forgekit-evidence-keys.json` returns `kid` matching `EVIDENCE_ED25519_KEY_ID`
5. [x] `POST /api/v1/evidence-packs` with `{ "url": "https://example.com" }` → completed (`npm run evidence:smoke` PASS)
6. [x] Open `/verify/{id}` when status is `completed` (verify PASS)

---

## 9. Kill criteria

**Hard freeze** (as priority #1 product) if **any two** by day 90:

1. &lt;3 paying accounts **and** &lt;$200 Evidence-attributable revenue  
2. &lt;1 OEM/production embed (only demos)  
3. Partners ignore cert/verify — only want raw screenshots  
4. Cannot get partners to repeat a one-line differentiation vs GoScreen Witness  
5. Gross margin &lt;50% after Chromium + TSA workarounds  

**Soft narrow:** If only ForgeKit upsell converts → keep as **premium screenshot option** (`format=attested` style), drop standalone legaltech GTM.

---

## 10. Competitor anchors (condensed)

| Vendor | Floor | Takeaway |
|--------|-------|----------|
| [GoScreen Immutable Witness](https://goscreenapi.com/immutable-witness) | 2–3 credits; plans $19–$79 | Closest API peer; overclaims "court-admissible" — do not copy |
| [Captureze](https://captureze.com/) | $19/$49/$149 | Public verify UX to copy; weaker seal story |
| [ProofSnap](https://getproofsnap.com/) | $8.99–$28.99; DFY $44.99/URL | Offline ZIP verify gold standard; extension-first |
| [Page Vault](https://www.page-vault.com/pricing/) | ~$195/user; On Demand $149+; affidavit $500 | Affidavit moat — anti-fit for our API |
| [Snapshot Archive](https://snapshotarchive.com/pricing) | $14–$129 | Monitoring only |
| [Hunchly](https://hunch.ly/pricing) | ~$169/yr | OSINT desktop — complementary |

Full historical matrix retained in git history of this file's first revision (2026-09-04 research dump) if needed.

---

## 11. Source index

| Topic | URL |
|-------|-----|
| FRE 902 | https://www.law.cornell.edu/rules/fre/rule_902 |
| DigiCert RFC 3161 TSA | https://knowledge.digicert.com/general-information/rfc3161-compliant-time-stamp-authority-server |
| WACZ 1.2 | https://specs.webrecorder.net/wacz/1.2.0/ |
| WACZ Auth | https://specs.webrecorder.net/wacz-auth/0.1.0/ |
| AWS Object Lock | https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html |
| R2 pricing | https://developers.cloudflare.com/r2/pricing/ |
| GoScreen Witness | https://goscreenapi.com/immutable-witness |
| GoScreen pricing | https://goscreenapi.com/pricing |
| ProofSnap lawyers (honest 902) | https://getproofsnap.com/evidence-for-lawyers.html |
| ProofSnap verify OSS | https://github.com/proofsnap/proofsnap-verify |
| Captureze | https://captureze.com/ |
| Visa TAP | https://developer.visa.com/capabilities/trusted-agent-protocol/docs |
| Visa CE3.0 | https://usa.visa.com/content/dam/VCOM/regional/na/us/support-legal/documents/compelling-evidence-3.0-merchant-readiness-mar2023.pdf |
| Sigstore trusted time (why not Rekor-as-TSA) | https://blog.sigstore.dev/trusted-time/ |
| MC Law web evidence guide | https://mclaw.io/blog/capturing-the-web--a-practitioners-guide-to-authenticating-website-screenshots-as-evidence-in-federal-court |

---

## Implementation start checklist (Day 0)

1. [x] Confirm Browserless + R2 available for captures  
2. [x] Choose ZIP lib (`fflate`)  
3. [x] HTML/headers/TLS capture path  
4. [x] DigiCert TSA client (live verify still pending smoke)  
5. [x] Migration SQL + **applied** remote (`npm run db:push` 2026-09-04)  
6. [x] `evidencePack: 10` in `CREDIT_WEIGHTS` + x402/catalog/OpenAPI/MCP  
7. [x] Generate Ed25519 keys → `.env.local` + Vercel (`npm run evidence:gen-keys`)  
8. [x] Live smoke pack + JWKS check (`npm run evidence:smoke` PASS 2026-09-04)  
9. [ ] Legal: counsel reviews disclaimer before public `/evidence` SEO page  

---

*Days 0–30 foundations + Days 31–60 packaging shipped 2026-09-04. Deploy packaging + re-run `npm run evidence:smoke`; then design partners and Days 61–90.*
