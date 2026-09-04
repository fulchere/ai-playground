# Monetization — Attested Agent Receipt (Priority #10 / 10)

**Priority:** **#10 / 10** (new revenue portfolio, Sep 2026) — **2027 horizon**; gated on #1 + #2  
**Status:** Research-complete product plan (2026-09-04) — **horizon 2027 category bet**  
**Product working name:** Attested Agent Receipt (AAR)  
**One-liner:** Middleware that, at agent checkout complete, emits a tamper-evident receipt: vision capture + structured JSON + branded PDF + QR hash verify — built for autonomous transaction disputes, not human click trails.  
**Related:** [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) · [agent-eyes-pack.md](./agent-eyes-pack.md) · [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md) · [x402-payments.md](../done/x402-payments.md) · [pdf-streaming-download.md](../done/pdf-streaming-download.md)

> **Positioning rule (non-negotiable):** Ship *tamper-evident, independently verifiable transaction receipts* that bind visual confirmation to protocol metadata (ACP / AP2 / TAP / Agent Pay / x402). **Do not** claim “network-compliant chargeback package,” “court-admissible,” or “guaranteed dispute win.” AAR is supporting documentation + operator evidence — networks, issuers, and counsel remain the arbiters.

> **Naming collision note:** ForgeKit’s earlier plan uses **AEP = Attested Evidence Packs** (general URL→cert packs). Separately, the open-source **A-Comm Evidence Protocol** also abbreviates as AEP ([a-comm-evidence-protocol](https://github.com/A-Comm-Tech/a-comm-evidence-protocol)). This doc uses **AAR (Attested Agent Receipt)** for the product SKU and treats A-Comm AEP as an *optional export/interop target*, not our brand.

---

## Table of contents

1. [The bet](#1-the-bet)
2. [Why 2027, not 2026](#2-why-2027-not-2026)
3. [Protocol landscape](#3-protocol-landscape)
4. [The evidence gap (market research)](#4-the-evidence-gap-market-research)
5. [Product architecture](#5-product-architecture)
6. [Receipt object schema](#6-receipt-object-schema)
7. [Pricing](#7-pricing)
8. [Dependencies (ship Evidence Pack + Agent Eyes first)](#8-dependencies-ship-evidence-pack--agent-eyes-first)
9. [30 / 60 / 90 after prerequisites](#9-30--60--90-after-prerequisites)
10. [GTM — embed in agent platforms](#10-gtm--embed-in-agent-platforms)
11. [Risks](#11-risks)
12. [Acceptance criteria & kill switches](#12-acceptance-criteria--kill-switches)
13. [Honest ranking vs other ForgeKit bets](#13-honest-ranking-vs-other-forgekit-bets)
14. [Sources](#14-sources)

---

## 1. The bet

**Category forming now; demand crystallizes when volume + dispute precedent meet.**

By late 2026 the *payment* rails for agent commerce exist in pilot/production form (ACP, AP2, Visa TAP, Mastercard Agent Pay, x402). The *dispute* rails do not. Chargeback evidence was designed for a human with a browser, an IP, and a click trail. When the buyer is an MCP server or a delegated agent:

| Traditional signal | What breaks under agent buyers |
|--------------------|--------------------------------|
| Device fingerprint | Belongs to agent runtime / cloud browser, not cardholder |
| Session / clickstream | Often absent; agent never “browsed” like a human |
| AVS / IP geography | Agent egress ≠ shopper location |
| “I clicked Buy” UX proof | Mandate / prompt may be hours earlier and ambiguous |

**ForgeKit’s wedge:** we already own the **pixels + PDF + QR + agent payment** stack. Attested Agent Receipt is the **middleware hook at checkout complete** that packages:

1. **Screenshot / vision capture** of confirmation / order / receipt surface (Agent Eyes presets when the agent is CU-driven; URL/HTML capture when the merchant owns a confirmation page).
2. **Structured JSON** binding order IDs, amounts, agent IDs, mandate refs, TAP/AP2/ACP/x402 correlation IDs.
3. **Branded PDF certificate** (merchant or agent-platform white-label) with hashes + disclaimer.
4. **QR → public hash verify** so a dispute analyst or issuer ops person can re-check integrity without an API key.

**Thesis in one sentence:** Whoever becomes the default `onCheckoutComplete → attestedReceipt` call for agent platforms owns a high-margin, usage-metered layer adjacent to every autonomous transaction — without becoming a PSP, network, or chargeback SaaS.

**What we are *not* betting:**

- Replacing Justt / Chargeflow / Stellagent (they assemble *representments*; we mint *receipt artifacts*).
- Becoming Visa TAP or AP2 (we store refs + hashes; we do not clear cards).
- Winning 2026 revenue from this SKU (volume is too early; see §2).

---

## 2. Why 2027, not 2026

| Gate | 2026 reality (as of research date) | 2027 expectation |
|------|------------------------------------|------------------|
| **Consumer agent checkout volume** | ACP Instant Checkout retreated (ChatGPT Instant Checkout retired ~Mar 2026 after thin Shopify adoption); protocol lives on as infra. Card-network agent pilots expanding, not yet mass GMV. | Broader merchant acceptance + agent-platform distribution; material % of CNP from agents in early verticals |
| **Dispute precedent** | Industry blogs define evidence needs; **network rulebooks still human-centric** (CE3.0 for 10.4, etc.). Few public “agentic chargeback win template” standards. | First wave of agentic disputes through VROL/issuer ops; templates + liability norms start to harden |
| **Liability clarity** | Merchants often remain MoR and absorb 100% risk; Reg E / PSD3 / AI Act gaps acknowledged by Worldpay, Justt, UCP commentators. | Partial liability shifts or clearer mandate-based defenses as TAP/AP2 data reaches issuers |
| **ForgeKit prerequisites** | Evidence Packs + Agent Eyes are **plans**, not shipped SKUs. PDF/QR/x402 are shipped. | AEP + Eyes live → AAR is a thin composition layer, not a greenfield product |
| **Buyer readiness** | Agent platforms optimize for conversion; merchants optimize for acceptance. Neither prioritizes dispute packaging until chargebacks sting. | Chargeback ratio / friendly-fraud pain forces “receipt at complete” into checklists |

**Strategic implication:** Rank **#10** — keep the schema, SDK hooks, and pSEO narrative warm in 2026; **do not** staff a full GTM push until prerequisites ship *and* at least one of: (a) ≥N design partners with live agent GMV, (b) network/issuer guidance citing visual + mandate corroboration, (c) Chargeflow/Justt-class partner asking for an evidence API.

**2026 allowed work (cheap optionality):**

- Schema draft + OpenAPI stub (this plan).
- Ensure Evidence Packs `checkout_evidence` pack type lands with AAR-compatible fields (§8).
- Agent Eyes CU presets so confirmation captures are vision-correct.
- Blog / pSEO: “agent checkout receipt attestation” as GEO bait (compounds #2 pSEO / #10 GEO playbook items).
- Watch A-Comm Evidence Protocol for export compatibility.

**2026 forbidden work (capital sink):**

- Building a full dispute orchestration UI.
- Sales team for “chargeback insurance.”
- Claiming CE3.0 / TAP compliance packages.
- Long retention (7y) infra before paying customers.

---

## 3. Protocol landscape

Layer cake for agentic commerce (ForgeKit sits at **evidence packaging**, not rails):

```
┌─────────────────────────────────────────────────────────────┐
│  Agent platforms (ChatGPT / Copilot / Perplexity / custom)  │
├─────────────────────────────────────────────────────────────┤
│  Checkout / commerce protocols                              │
│    ACP (OpenAI × Stripe) · UCP · merchant ACP endpoints     │
├─────────────────────────────────────────────────────────────┤
│  Intent / mandate governance                                │
│    AP2 (Google → FIDO) Intent + Cart + Payment Mandates     │
├─────────────────────────────────────────────────────────────┤
│  Card-network agent identity / tokens                       │
│    Visa TAP · Mastercard Agent Pay / Verifiable Intent      │
├─────────────────────────────────────────────────────────────┤
│  Agent-native HTTP micropayments                            │
│    x402 (USDC / Base; ForgeKit already live)                │
├─────────────────────────────────────────────────────────────┤
│  Dispute / representment SaaS                               │
│    Justt · Chargeflow · Stellagent ResolveLab               │
├─────────────────────────────────────────────────────────────┤
│  ★ ForgeKit Attested Agent Receipt (AAR)                    │
│    capture + JSON + PDF + QR verify · optional A-Comm AEP   │
└─────────────────────────────────────────────────────────────┘
```

### 3.1 ACP — Agentic Commerce Protocol (OpenAI × Stripe)

| Item | Detail |
|------|--------|
| **What** | Open standard (Apache 2.0) for agent↔merchant checkout; merchant remains system of record / MoR |
| **Maintainers** | OpenAI + Stripe founding maintainers; TSC expanding (e.g. Meta seat) |
| **Lifecycle** | `POST /checkout_sessions` → update → **`/complete`** → cancel; capability negotiation; payment handlers |
| **Versions** | Date-versioned; stable snapshot cited in ecosystem: **2026-04-17** (cart, feed, orders, auth, MCP) |
| **History signal** | Powered ChatGPT Instant Checkout (Etsy + limited Shopify); Instant Checkout **retired ~Mar 2026** — protocol continued (PayPal handler, Stripe Agentic Commerce Suite) |
| **AAR hook** | On merchant (or agent) **complete** success: call ForgeKit with session id, order id, line items, amount, payment handler id |

Refs: [agentic-commerce-protocol](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol) · [agenticcommerce.dev sellers](https://www.agenticcommerce.dev/docs/getting-started/sellers)

### 3.2 AP2 — Agent Payments Protocol (Google)

| Item | Detail |
|------|--------|
| **What** | Cross-rail **mandate** layer: signed Intent / Cart / Payment mandates as verifiable credentials; rail-neutral |
| **Role** | Governance of *what* the agent may buy; composes with Visa TAP / Mastercard Agent Pay underneath |
| **Dispute angle** | Spec focuses on auth artifacts; **retention details largely out of scope** — merchants must still archive |
| **AAR hook** | Sidecar: `intent_mandate_id`, `cart_mandate_hash`, signature fingerprints (store hashes + URIs, not secrets) |

Refs: [google-agentic-commerce/ap2](https://github.com/google-agentic-commerce/ap2) · [ap2-protocol.org](https://ap2-protocol.org/)

### 3.3 Visa Trusted Agent Protocol (TAP)

| Item | Detail |
|------|--------|
| **What** | Visa-network recognition of approved agents via **HTTP Message Signatures (RFC 9421)** (`agent-browser-auth` / `agent-payer-auth`) |
| **What it is not** | Does **not** (public docs) define screenshot packs, chargeback reason codes, or VROL checklists |
| **Merchant practice** | Retain signature bases, Signature headers, agent IDs, recognition tokens, timestamps |
| **AAR hook** | Embed TAP header digests + agent id in receipt JSON; optional screenshot of confirmation as *supplemental* visual |

Refs: [Visa TAP docs](https://developer.visa.com/capabilities/trusted-agent-protocol/docs) · AEP plan §3.1

### 3.4 Mastercard Agent Pay

| Item | Detail |
|------|--------|
| **What** | Mastercard-rail agent payment infra; Agentic Tokens; Verifiable Intent (SD-JWT layered credentials) |
| **Timeline signal** | US rollout progressing; global expansion through 2026; AP2 launch partner (Sep 2025 cohort with Visa) |
| **AAR hook** | Token / credential fingerprint + constraint summary fields in receipt metadata |

### 3.5 x402 (Coinbase / ecosystem — ForgeKit shipped)

| Item | Detail |
|------|--------|
| **What** | HTTP 402 micropayment for agent-callable APIs; ForgeKit dual-rail live on product routes |
| **AAR fit** | (1) Agents pay **for** receipts via x402; (2) receipts can *attest* that an x402 settlement occurred for a commerce call (correlation id + amount USDC) |
| **Honest limit** | x402 Bazaar GMV still small; treat as distribution + crypto-native lane, not primary AAR revenue in Y1 |

Ref: [done/x402-payments.md](../done/x402-payments.md)

### 3.6 A-Comm Evidence Protocol (open AEP) — interop target

| Item | Detail |
|------|--------|
| **What** | Open Apache-2.0 **hash-chained** evidence artifacts for agentic commerce; DisputeBundle export |
| **Gap it claims** | Mandates prove authorization-time consent; TAP proves agent identity — neither seals a durable **outcome trail** (charged / delivered / refunded) |
| **ForgeKit stance** | Optional `export: "a_comm_aep"` that maps AAR receipt → chain artifact; do not rename ForgeKit product to AEP |

Ref: [A-Comm-Tech/a-comm-evidence-protocol](https://github.com/A-Comm-Tech/a-comm-evidence-protocol)

### 3.7 How protocols relate (one paragraph)

ACP (and similar) moves the **cart and complete** handshake. AP2 wraps **user intent** as mandates. Visa TAP / Mastercard Agent Pay bind **agent identity and network tokens** on card rails. x402 settles **agent-to-API** crypto micropayments. **None of them mint a merchant-facing branded PDF receipt with QR verify of the confirmation surface.** That packaging gap is AAR. Chargeback SaaS (Justt, Chargeflow, Stellagent) sits *above* AAR: they consume receipts + mandates into representments.

---

## 4. The evidence gap (market research)

### 4.1 What dispute vendors say (2025–2026)

| Vendor / source | Core claim | Implication for AAR |
|-----------------|------------|----------------------|
| **Justt** | When AI buys, human click trails disappear; device = agent server; auth may be an ambiguous prompt | Need durable, portable artifacts at transaction time, not after dispute |
| **Chargeflow** | Agentic playbook: delegated authority, parameter/scope compliance, notification timestamps; cites TAP, AP2, Agent Pay, ACP | JSON sidecar must carry mandate/scope fields; visual alone is insufficient |
| **Stellagent** | “Payments are ready, disputes are not”; evidence architecture = consent + limits + timestamped action log | Sell as *evidence architecture middleware*, not another payments SDK |
| **Checkout.com** | Shift from yes/no auth to delegation context; store agent IDs, mandate logs, orchestration traces | AAR correlates visual confirmation with those IDs |
| **Worldpay** | Liability still being written; intent verification + agent reputation matter | Avoid liability warranties; position as record-keeping |
| **Evidora / industry blogs** | Four layers: delegation event, agent credential, **rendered confirmation surface**, post-purchase acknowledgment | Layer 3 is literally ForgeKit’s job |

### 4.2 What networks still require (honesty)

- **Visa CE3.0** (fraud 10.4): structured prior-txn + IP/Device matches — **not** screenshot certificates. AAR is corroboration only.
- **TAP / Agent Pay**: identity and intent rails; **no public “attach PDF receipt” rule**.
- **Friendly fraud / “agent went rogue”**: emerging narrative; evidence = mandate scope vs executed cart — AAR binds *executed confirmation UI* to *declared cart JSON*.

### 4.3 Category whitespace

```
                    MANDATE / IDENTITY LOGS
                    (AP2, TAP, Agent Pay, ACP session)
                              │
                              │  missing link today
                              ▼
                    ★ ATTESTED VISUAL + PDF RECEIPT
                    (ForgeKit AAR)
                              │
                              ▼
                    REPRESENTMENT ASSEMBLY
                    (Justt, Chargeflow, Stellagent, in-house)
```

**Whitespace:** API-native, agent-payable, sub-$0.10 receipt minting that agent platforms can embed as one webhook/SDK call — neither forensic legal SaaS ($149+/URL Page Vault) nor full dispute AI.

---

## 5. Product architecture

### 5.1 Composition (build on what we own)

```
                    Agent platform / merchant OMS
                              │
              onCheckoutComplete(order, mandates, urls)
                              │
                              ▼
┌──────────────────────────────────────────────────────────────┐
│                 ForgeKit Attested Agent Receipt              │
│  ┌────────────┐  ┌─────────────┐  ┌──────────┐  ┌─────────┐ │
│  │ Agent Eyes │  │ Evidence    │  │ PDF API  │  │ QR API  │ │
│  │ capture /  │→ │ Pack core   │→ │ branded  │→ │ verify  │ │
│  │ assert     │  │ hash+TSA    │  │ cert     │  │ URL     │ │
│  └────────────┘  └─────────────┘  └──────────┘  └─────────┘ │
│                         │                                    │
│                         ▼                                    │
│              receipt_id + verify URL + ZIP                   │
│              dual-rail: credits │ x402                       │
└──────────────────────────────────────────────────────────────┘
```

| Layer | Existing ForgeKit asset | AAR use |
|-------|-------------------------|---------|
| Capture | Screenshot jobs + **Agent Eyes** CU presets / observe | Confirmation page, agent viewport, optional SoM for “Buy” control |
| Attestation | **Attested Evidence Packs** (hash, RFC 3161, CoC, verify page) | Specialize pack_type `agent_receipt` |
| Document | **PDF** streaming / Chromium PDF | Branded multi-page receipt certificate |
| Verify UX | QR generate + decode shipped | QR encodes `https://useforgekit.dev/verify/aar_…` (or customer CNAME) |
| Payment | Credits + **x402** | Agent platforms mint receipts autonomously |

### 5.2 Runtime modes

| Mode | When | Input | Notes |
|------|------|-------|-------|
| **A. URL capture** | Merchant hosts `/orders/{id}/confirmation` | `confirmation_url` | Default; SSRF-hardened; prefer merchant-authorized URLs |
| **B. Inline HTML** | Agent has DOM / HTML of confirmation | `html` + `base_url` | Eyes/HTML path; no second navigation |
| **C. Agent session screenshot** | CU agent just completed buy | `png_base64` + viewport meta + Eyes assert | Skip re-browse; hash the agent’s last frame |
| **D. Metadata-only (thin)** | No visual available | JSON + PDF text receipt | Cheaper SKU; weaker for disputes; still hash-sealed |

Prefer A or C for dispute strength. D is lead-gen / logging only.

### 5.3 API surface (draft)

```http
POST /api/v1/agent-receipts
Authorization: Bearer fk_...   # or x402
Content-Type: application/json

{
  "schema_version": "aar.1",
  "trigger": "checkout_complete",
  "capture": {
    "mode": "url",
    "confirmation_url": "https://merchant.example/orders/ord_123/confirm",
    "preset": "claude_standard"
  },
  "commerce": {
    "protocol": "acp",
    "checkout_session_id": "cs_...",
    "order_id": "ord_123",
    "currency": "USD",
    "amount_minor": 4999,
    "line_items": [
      { "sku": "TEE-1", "name": "Tee", "quantity": 1, "amount_minor": 4999 }
    ],
    "merchant_id": "acct_...",
    "buyer_ref": "user_hash_not_pii"
  },
  "agent": {
    "agent_id": "agent_...",
    "platform": "openai",
    "tap": { "signature_input_sha256": "...", "keyid": "..." },
    "ap2": { "intent_mandate_id": "...", "cart_mandate_hash": "..." },
    "x402": { "settlement_tx": null }
  },
  "branding": {
    "logo_url": "https://cdn.merchant.example/logo.png",
    "primary_color": "#0B1F17",
    "product_name": "Acme Orders"
  },
  "retention_days": 365,
  "webhook_url": "https://platform.example/hooks/aar"
}
```

```http
GET  /api/v1/agent-receipts/{receipt_id}
GET  /api/v1/agent-receipts/{receipt_id}/certificate.pdf
GET  /api/v1/agent-receipts/{receipt_id}/archive.zip
GET  /verify/{receipt_id}          # public HTML
POST /api/v1/agent-receipts/{receipt_id}/verify
```

**MCP tool:** `forgekit_agent_receipt` — for agent platforms that complete checkout inside the tool loop.

**Webhook:** `agent_receipt.completed` with `receipt_id`, hashes, `verify_url`, artifact URLs.

### 5.4 White-label

| Tier | Behavior |
|------|----------|
| ForgeKit default | PDF says “Attested by ForgeKit”; verify on useforgekit.dev |
| Platform brand | Logo + colors; footer “Powered by ForgeKit” (badge loop synergy) |
| Enterprise | Custom verify domain (`receipts.customer.com`) via CNAME + signed JWT for verify |

---

## 6. Receipt object schema

Canonical object stored as `receipt.json` inside the ZIP (and returned by GET). Align field names with Evidence Pack manifest where possible; extend for commerce.

```json
{
  "receipt_id": "aar_01J...",
  "schema_version": "aar.1",
  "kind": "attested_agent_receipt",
  "created_at": "2027-03-15T18:22:01.000Z",
  "trigger": "checkout_complete",
  "tool": { "name": "forgekit-aar", "version": "1.0.0" },

  "commerce": {
    "protocol": "acp",
    "protocol_version": "2026-04-17",
    "checkout_session_id": "cs_...",
    "order_id": "ord_123",
    "merchant_of_record": "merchant",
    "currency": "USD",
    "amount_minor": 4999,
    "line_items": [],
    "fulfillment_status_at_capture": "confirmed"
  },

  "agent": {
    "agent_id": "agent_...",
    "platform": "openai",
    "tap": {
      "present": true,
      "signature_input_sha256": "...",
      "keyid": "..."
    },
    "ap2": {
      "intent_mandate_id": "...",
      "cart_mandate_hash": "...",
      "payment_mandate_id": null
    },
    "mastercard_agent_pay": { "token_fingerprint": null },
    "x402": { "network": null, "settlement_ref": null }
  },

  "capture": {
    "mode": "url",
    "requested_url": "https://...",
    "final_url": "https://...",
    "http_status": 200,
    "viewport": { "width": 1280, "height": 720 },
    "user_agent": "...",
    "eyes_preset": "claude_standard",
    "assert": {
      "ran": true,
      "intent": "order confirmation visible with order id",
      "result": "pass"
    }
  },

  "artifacts": [
    {
      "name": "confirmation.png",
      "sha256": "...",
      "bytes": 0,
      "media_type": "image/png"
    },
    {
      "name": "certificate.pdf",
      "sha256": "...",
      "bytes": 0,
      "media_type": "application/pdf"
    },
    {
      "name": "receipt.json",
      "sha256": "...",
      "bytes": 0,
      "media_type": "application/json"
    }
  ],

  "integrity": {
    "manifest_sha256": "...",
    "signature": {
      "alg": "Ed25519",
      "key_id": "forgekit-aar-2027-01",
      "sig_b64": "..."
    },
    "rfc3161": {
      "tsa": "digicert",
      "token_file": "manifest.tsr",
      "gen_time": "..."
    }
  },

  "verify": {
    "url": "https://useforgekit.dev/verify/aar_01J...",
    "qr_payload": "https://useforgekit.dev/verify/aar_01J..."
  },

  "custody": [
    { "at": "...", "actor": "system", "action": "created" },
    { "at": "...", "actor": "system", "action": "captured" },
    { "at": "...", "actor": "system", "action": "hashed" },
    { "at": "...", "actor": "system", "action": "timestamped" },
    { "at": "...", "actor": "api_key:fk_...", "action": "retrieved" }
  ],

  "retention": {
    "retained_until": "2028-03-15T00:00:00Z",
    "tombstone_after_delete": true
  },

  "disclaimer": "Tamper-evident agent transaction receipt. Not a legal opinion, affidavit, or card-network compliance package."
}
```

### 6.1 Certificate PDF contents (1–3 pages)

1. **Brand header** + “Attested Agent Receipt”  
2. Order summary (id, amount, currency, UTC time)  
3. Agent / protocol refs (truncated ids)  
4. Embedded confirmation thumbnail  
5. SHA-256 table + TSA name  
6. **QR** → verify URL  
7. Disclaimer footer (mandatory)

### 6.2 PII policy

- Prefer **hashed buyer refs**, not email/PAN/AVS raw.  
- Redact payment tokens; store fingerprints only.  
- Confirmation screenshots may contain PII — retention tiers + ZDR flag (`no_store_pixels: true` keeps hashes + JSON only) for Enterprise Compliance adjacency ([playbook §6](../playbooks/passive-income-runner-ups-playbook.md)).

---

## 7. Pricing

**Target band:** **$0.02–$0.10 per receipt** (credits or x402 USDC), depending on capture mode and retention.

| SKU | What’s included | Price band | Credits @ $0.002 |
|-----|-----------------|------------|------------------|
| **AAR Thin** | JSON + PDF text + hash + QR (no screenshot) | **$0.02** | ~10 |
| **AAR Standard** | Screenshot + JSON + branded PDF + RFC3161 + verify | **$0.05** | ~25 |
| **AAR Eyes** | CU preset / assert + Standard | **$0.07** | ~35 |
| **AAR Forensic** | + HAR/WARC (post–Evidence Pack L3) | **$0.10** | ~50 |
| Retention 30→365 | Upgrade | **+$0.02** once | ~10 |
| Retention 365→2555 | Enterprise | quote / monthly | — |

**Anchors:**

| Comparable | Price signal | AAR differentiation |
|------------|--------------|---------------------|
| GoScreen Immutable Witness | ~2–3 credits / cert; plans $19–79/mo | Agent checkout schema + x402 + MCP |
| ProofSnap SnapPack | ~$0.50+/capture retail | API middleware, not extension |
| Page Vault On Demand | $149–349+/URL | Wrong price for agent volume |
| ForgeKit screenshot alone | $0.002 | AAR is *outcome packaging*, not raw capture |
| Chargeflow / Justt | SaaS ACV on disputes won | Complementary; they buy/embed AAR |

**Unit economics (Standard $0.05):**

| Cost component | Estimate |
|----------------|----------|
| Browserless / capture | $0.005–0.015 |
| PDF + storage (365d, ~2MB) | $0.002–0.008 |
| RFC 3161 | ~$0 (public TSA) → watch ToS/rate limits |
| Edge / bandwidth | $0.001 |
| **Gross margin target** | **≥70%** at $0.05 Standard |

**Packaging:**

- PAYG credits (primary human/dev).  
- x402 per-call for autonomous platforms (**$0.05** USDC Standard).  
- Platform commit: e.g. **$499/mo** includes 12k Standard receipts (~$0.041 effective) + webhook SLA.  
- Do not sell “dispute insurance.”

**Revenue scenarios (illustrative, post-prereq):**

| Scenario | Receipts/mo | Mix | MRR |
|----------|-------------|-----|-----|
| Quiet 2027 | 5k | mostly Standard | ~$200–400 |
| Design-partner win | 50k | Standard + Eyes | ~$2.5–4k |
| Embedded in 1 mid agent platform | 500k | Thin + Standard | ~$15–30k |
| Category breakout | 5M | Thin heavy | $100k+ (infra/staff scale) |

Treat upper bands as **optionality**, not forecast. Rank #10 means we accept long optionality.

---

## 8. Dependencies (ship Evidence Pack + Agent Eyes first)

AAR is a **composition product**. Building it before prerequisites = re-implementing attestation and CU capture twice.

### 8.1 Hard prerequisites (must ship)

| Dependency | Why AAR needs it | Source plan |
|------------|------------------|-------------|
| **Attested Evidence Packs** | Hash manifest, RFC 3161, Ed25519, `/verify`, CoC log, retention, certificate PDF patterns | [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) |
| **Agent Eyes Pack** | CU-ready presets, sync capture, optional assert that “confirmation” is visible | [agent-eyes-pack.md](./agent-eyes-pack.md) |
| **PDF + QR + x402** | Already shipped — reuse | [pdf-streaming-download.md](../done/pdf-streaming-download.md) · [x402-payments.md](../done/x402-payments.md) |

### 8.2 Soft prerequisites (accelerate GTM)

| Dependency | Why |
|------------|-----|
| Evidence Pack `checkout_evidence` pack type | Field overlap; AAR becomes thin wrapper |
| Growth commerce metrics | Attribute AAR settlements in dashboard |
| Discoverability / MCP listings | Agent platforms discover `forgekit_agent_receipt` |
| Enterprise Compliance tier (playbook #6) | Long retention + DPA for merchant MoR buyers |

### 8.3 Explicit sequencing

```
NOW (2026)
  → Ship/finish Evidence Packs MVP
  → Ship Agent Eyes MVP
  → Keep AAR schema + this plan evergreen

AFTER BOTH GREEN
  → AAR 30/60/90 (§9)
  → Platform embed GTM (§10)

KILL IF
  → Evidence Packs abandoned OR Eyes fails acceptance
  → (do not start AAR engineering)
```

### 8.4 What Evidence Packs should land *for* AAR

When implementing AEP, include:

- [ ] `pack_type: "checkout_evidence"` with mandate/TAP sidecar fields  
- [ ] Certificate PDF QR → verify (shared with AAR)  
- [ ] Retention 365 default option for commerce  
- [ ] Webhook on complete  
- [ ] x402 price row reserved: `agent-receipt` / `evidence-pack`

---

## 9. 30 / 60 / 90 after prerequisites

> Clock starts only when Evidence Packs MVP **and** Agent Eyes MVP meet their own acceptance criteria. Days below are **elapsed build days**, not calendar 2026.

### Days 0–30 — Thin vertical slice

**Build**

- [ ] `aar.1` schema frozen; OpenAPI published  
- [ ] `POST /api/v1/agent-receipts` wrapping Evidence Pack create + commerce fields  
- [ ] Modes A (URL) + D (metadata-only)  
- [ ] Branded PDF template (logo/color params)  
- [ ] QR on cert + public `/verify/aar_*` (reuse verify infra)  
- [ ] Credits + x402 price ($0.02 Thin / $0.05 Standard)  
- [ ] Webhook `agent_receipt.completed`  
- [ ] Dashboard list/download  

**Acceptance**

- Round-trip: create → ZIP contains png (Standard) + receipt.json + certificate.pdf + .tsr  
- Mutating any byte fails verify page  
- P50 Standard receipt < 60s on simple confirmation URLs  
- Zero “court-admissible” / “CE3.0 compliant” copy  

### Days 31–60 — Agent platform embeddability

**Build**

- [ ] Mode C: accept Eyes/CU screenshot upload + assert pass/fail recorded  
- [ ] Mode B: inline HTML  
- [ ] MCP `forgekit_agent_receipt` + Bazaar discovery schemas  
- [ ] ACP complete webhook sample app (Next.js merchant stub)  
- [ ] AP2/TAP field validation (presence/format only; no crypto verify of network signatures in MVP)  
- [ ] Optional `export: "a_comm_aep"` experimental  
- [ ] 3 design partners (agent platform **or** merchant MoR)  

**Acceptance**

- Partner can mint receipt with one HTTP call from checkout-complete handler  
- ≥100 organic or partner receipts in 14 days  
- Gross margin ≥60% on Standard (instrument COGS)  

### Days 61–90 — GTM harden / kill decision

**Build**

- [ ] Platform commit SKU ($499/mo)  
- [ ] White-label verify CNAME (Enterprise path)  
- [ ] pSEO / docs: “Attested Agent Receipt” hub + ACP/AP2 integration guides  
- [ ] Partner one-pager for Justt/Chargeflow/Stellagent-style embeds  
- [ ] Retention tombstones + ZDR pixel flag  

**Acceptance / go-forward**

See §12. If kill: keep schema + Thin as Evidence Pack preset; stop platform sales.

---

## 10. GTM — embed in agent platforms

**Primary GTM:** be the default receipt middleware *inside* agent platforms and merchant ACP implementations — not end-user SEO for “chargeback help.”

### 10.1 ICP priority order

| Priority | Buyer | Why they pay |
|----------|-------|--------------|
| **P0** | Agent platforms / orchestrators shipping checkout | Liability optics + merchant onboarding requirement |
| **P0** | Merchants implementing ACP `/complete` | MoR evidence debt |
| **P1** | PSPs / acquirers offering “agent-ready” add-ons | Bundle receipts into merchant dashboard |
| **P1** | Chargeback SaaS | Ingest AAR ZIPs into representments |
| **P2** | Direct mid-market merchants | Only after templates exist |

### 10.2 Embed motions

1. **SDK one-liner** — `forgekit.receipts.create({...})` in ACP complete handler.  
2. **Webhook bridge** — Stripe / ACP / shop webhooks → ForgeKit.  
3. **MCP tool** — agent calls receipt tool immediately after purchase tool.  
4. **Marketplace listing** — x402 Bazaar + MCP registries (“attested checkout receipt”).  
5. **Co-sell** — Justt/Chargeflow/Stellagent partnership: they recommend ForgeKit mint; we never compete on win-rate AI.

### 10.3 Messaging (safe)

| Say | Don’t say |
|-----|-----------|
| Tamper-evident receipt at agent checkout complete | Court-admissible / guaranteed win |
| Binds confirmation pixels to ACP/AP2/TAP refs | Visa-compliant CE3.0 package |
| Independently QR-verifiable | Replaces affidavits |
| Middleware for autonomous transactions | Chargeback insurance |

### 10.4 2026 narrative (pre-revenue)

- Publish integration sketches for ACP complete + AP2 mandate sidecar.  
- GEO pages: “agentic commerce evidence,” “agent checkout receipt attestation.”  
- Speak at agent-payments community; contribute feedback to A-Comm AEP if useful.

---

## 11. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| **Category too early** — platforms won’t pay until disputes hurt | High | Rank #10; gate engineering on prereqs + partner signal |
| **Protocol churn** — ACP/AP2/TAP fields rename | Med | `schema_version`; opaque `extensions` bag |
| **Naming collision with A-Comm AEP** | Med | Brand **Attested Agent Receipt / AAR**; interop, don’t rename |
| **Legal overclaim** | High | Same ban-list as Evidence Packs; counsel review |
| **PII in screenshots** | High | ZDR option; retention caps; DPA path |
| **GoScreen / Captureze expand into “agent receipt”** | Med | Win on agent rails + embed SDK + x402 dual-rail |
| **Chargeback SaaS builds capture in-house** | Med | Partner early; be cheaper infrastructure |
| **x402-only revenue fantasy** | Med | Credits + platform commits as primary |
| **Confirmation URL anti-bot / login wall** | High | Modes B/C; merchant-authorized sessions; fail loud |
| **TSA / key compromise** | Med | Shared Evidence Pack controls |
| **We become “hands” (browser automation for checkout)** | High | Explicit non-goal — Eyes not hands; no payment execution |

### Non-goals (product)

- Executing payments or holding card data  
- Submitting VROL / issuer representments  
- Affidavits or expert witness  
- Guaranteeing liability shift from merchant to platform  
- Continuous website archiving  

---

## 12. Acceptance criteria & kill switches

### 12.1 Ship acceptance (end of AAR 90)

- [ ] Standard receipt: screenshot + `receipt.json` + branded PDF + QR verify + RFC3161  
- [ ] Public verify detects tampering  
- [ ] Dual-rail credits + x402 live  
- [ ] ≥1 agent platform **or** ≥3 merchants minting in production  
- [ ] Docs for ACP complete hook + AP2/TAP sidecar  
- [ ] Legal copy review passed  

### 12.2 Success metrics (6 months post-ship)

| Metric | Healthy | Struggle |
|--------|---------|----------|
| Paying receipts / mo | ≥20k | <2k |
| Platform embeds | ≥1 meaningful | 0 |
| Gross margin Standard | ≥70% | <50% |
| Support load | <2 hrs/wk | Schema/legal tickets dominate |
| Partner inbound (dispute SaaS) | ≥2 serious | 0 |

### 12.3 Kill / pivot triggers

| Trigger | Action |
|---------|--------|
| Evidence Packs or Eyes cancelled | **Do not build AAR** |
| 90 days post-ship: <1k receipts and 0 embeds | **Kill GTM**; keep Thin as Evidence Pack preset |
| Network ships free official “receipt PDF” in TAP/ACP | **Pivot** to pure capture/Eyes; stop certificate positioning |
| Legal risk from overclaiming customers | **Tighten copy** or sunset SKU |
| Margin <40% after COGS work | Raise price to $0.08–0.10 or cut Forensic |

### 12.4 Pivot options (if kill)

1. **Preset only** — `pack_type: agent_receipt` inside Evidence Packs; no separate SKU.  
2. **Eyes-only** — sell confirmation assert without TSA certificate.  
3. **Export-only** — generate A-Comm DisputeBundle from customer-supplied artifacts (no capture).  

---

## 13. Honest ranking vs other ForgeKit bets

| Rank | Bet | Horizon | Why relative to AAR |
|------|-----|---------|---------------------|
| #1 | Agent ship verification | Now | Live rails; distribution |
| #2 | pSEO compounding | Now | Indexation-gated cash |
| #3 | Benchmark data | Near | Catalog + GEO |
| — | Evidence Packs | Near | **Prerequisite** for AAR |
| — | Agent Eyes | Near | **Prerequisite** for AAR |
| #4–#9 | Runner-ups playbook | Mixed | Billing, badge, compliance… |
| **#10** | **Attested Agent Receipt** | **2027** | Highest category upside; longest dependency + market maturity chain |

**Passive quality (2027+):** ★★★★★ if embedded — usage meters on every autonomous checkout with near-zero sales touch after SDK land.  
**Passive quality (2026):** ★ — research + schema only.

---

## 14. Sources

### Protocols

- [Agentic Commerce Protocol (OpenAI × Stripe)](https://github.com/agentic-commerce-protocol/agentic-commerce-protocol)  
- [ACP sellers guide](https://www.agenticcommerce.dev/docs/getting-started/sellers)  
- [Google AP2](https://github.com/google-agentic-commerce/ap2) · [ap2-protocol.org](https://ap2-protocol.org/)  
- [Visa Trusted Agent Protocol](https://developer.visa.com/capabilities/trusted-agent-protocol/docs)  
- [A-Comm Evidence Protocol](https://github.com/A-Comm-Tech/a-comm-evidence-protocol)  
- [x402](https://x402.org) · ForgeKit [x402-payments.md](../done/x402-payments.md)

### Evidence / chargeback gap

- [Justt — Agentic Commerce Chargebacks and the Evidence Gap](https://justt.ai/blog/solving-agentic-commerce-chargebacks/)  
- [Justt — Chargeback Liability Gap](https://justt.ai/blog/ai-agent-chargeback-liability/)  
- [Chargeflow — Agentic Commerce Evidence Playbook](https://www.chargeflow.io/blog/agentic-commerce-chargebacks-the-evidence-playbook-merchants-need)  
- [Stellagent — Payments Ready, Disputes Not](https://stellagent.ai/insights/agentic-commerce-dispute-infrastructure-gap)  
- [Stellagent — Merchant Checklist](https://stellagent.ai/insights/agentic-commerce-merchant-checklist)  
- [Checkout.com — Chargebacks in agentic commerce](https://www.checkout.com/blog/chargebacks-in-agentic-commerce-how-merchants-can-stay-ahead)  
- [Worldpay — Liability still being written](https://www.worldpay.com/en/insights/articles/agentic-commerce-liability-is-still-being-written)  
- Visa CE3.0 merchant readiness PDF (traditional fraud evidence — contrast, not substitute)

### Internal

- [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md)  
- [agent-eyes-pack.md](./agent-eyes-pack.md)  
- [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md)

---

## Checklist (planning only — do not start eng until gates)

- [ ] Evidence Packs MVP accepted  
- [ ] Agent Eyes MVP accepted  
- [ ] Re-validate ACP/AP2/TAP field names against then-current specs  
- [ ] Confirm ≥1 design partner with live agent checkout  
- [ ] Then execute §9 30/60/90  
