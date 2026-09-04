# Monetization — Attested Evidence Packs (Priority #1 / 10)

**Priority:** **#1 / 10** (new revenue portfolio, Sep 2026) — Top 3 build-first  
**Status:** **Implementation-ready** (reviewed 2026-09-04) — research + codebase map + business/tech stress-test complete  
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
9. [Kill criteria](#9-kill-criteria)
10. [Competitor anchors (condensed)](#10-competitor-anchors-condensed)
11. [Source index](#11-source-index)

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

- [ ] Pack schema v1 + ZIP layout above
- [ ] Capture reuse + HTML + headers (+ TLS best-effort)
- [ ] Full SHA-256 per artifact + `pack_root_sha256`
- [ ] Ed25519 sign + JWKS publish
- [ ] RFC 3161 primary + OTS secondary; fail closed on RFC 3161
- [ ] Certificate PDF (disclaimer-heavy) + QR
- [ ] Public `/verify/{id}` + VERIFY.md offline path
- [ ] Credits `evidencePack` = 10 + OpenAPI/catalog/docs
- [ ] SSRF, timeouts, size caps, robots-respect mode
- [ ] Banned-phrase check for "court-admissible" / "affidavit" in AEP UI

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

- [ ] Spike: HTML + headers (+ TLS) from Browserless/CDP; document fallback
- [ ] Migration: `evidence_packs`, `evidence_artifacts`, `evidence_custody_events`
- [ ] Module: hash → JCS manifest → Ed25519 → RFC 3161 → OTS
- [ ] JWKS at `/.well-known/forgekit-evidence-keys.json`
- [ ] `POST/GET /api/v1/evidence-packs` + archive.zip + certificate.pdf
- [ ] Public `/verify/{id}`
- [ ] Wire `evidencePack` = 10 credits across pricing, x402, catalog, OpenAPI, docs playground
- [ ] Private R2 prefix + retention_days 30/90
- [ ] Hardening: SSRF, timeouts, size caps
- [ ] Copy lint: ban "court-admissible", "affidavit", "court-ready" on AEP routes/pages

**Acceptance**

- Public URL → pack P50 &lt; 60s on simple static pages
- Full SHA-256 recompute matches manifest; `pack_root` verifies
- `openssl ts -verify` (or documented) succeeds
- Signature verifies with published key
- Verify page FAILs if any artifact byte flipped
- Failed TSA ⇒ failed pack (no silent unattested success)
- Zero banned phrases in AEP UI

### Days 31–60 — Partners & packaging

- [ ] Certificate PDF polish (QR, MAP fields when `pack_type=map`)
- [ ] Retention 365 + tombstone policy
- [ ] Dashboard: list / download ZIP / open verify
- [ ] MCP `forgekit_evidence_pack` (+ optional x402)
- [ ] Docs + Postman + VERIFY.md offline path
- [ ] Recruit ≥3 design partners from revised list; weekly feedback
- [ ] In-app upsell experiment on screenshot success UI

**Acceptance**

- ≥3 partners create ≥30 packs total
- ≥2 confirm verify URL usable with a counterparty/email
- ≥1 OEM partner calls API from non-demo environment
- Gross margin estimate documented (Chromium + TSA + storage)
- Support macro for "will this hold up in court?" live

### Days 61–90 — Monetize & decide

- [ ] Stripe Evidence Starter/Pro/Business add-ons
- [ ] SEO landing `/evidence` (honest copy; counsel-reviewed)
- [ ] Optional: change-detect → pack webhook hook (shared with Agency Monitor)
- [ ] WACZ forensic **spike** behind flag — go/no-go memo
- [ ] Abuse/ToS + insurance check with counsel
- [ ] Status/ops note for TSA dependency

**Acceptance**

- ≥3 paid accounts **or** ≥$200 Evidence-attributable revenue
- P95 success ≥95% on partner allowlisted domains
- Third party verifies a ZIP offline successfully
- Decision memo: WACZ Q4 vs defer; QTSP defer
- Move GA checklist items to `docs/done/` when shipped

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

1. Confirm Browserless prod credentials + R2 private prefix strategy  
2. Choose ZIP lib (`fflate` preferred for edge size)  
3. Spike HTML/headers capture path (≤2 days)  
4. Spike DigiCert TSA round-trip + `openssl ts -verify`  
5. Draft migration SQL for evidence tables  
6. Add `evidencePack: 10` to `CREDIT_WEIGHTS` behind feature flag  
7. Legal: counsel reviews disclaimer + banned phrases before public `/evidence`

---

*Reviewed 2026-09-04 against codebase + online best practices + business stress-test. Ready to implement MVP per §8 Days 0–30.*
