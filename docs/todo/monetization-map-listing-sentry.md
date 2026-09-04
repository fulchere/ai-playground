# Monetization — MAP + Marketplace Listing Sentry (Priority #5 / 10)

**Priority:** **#5 / 10** (new revenue portfolio, Sep 2026) — gated on Evidence Packs (#1)  
**Status:** Research complete (2026-09-04) — product plan / backlog  
**Product working name:** Listing Sentry (internal); public name TBD — candidates: *ForgeKit Listing Sentry*, *MAP Evidence Monitor*, *PDP Sentry*  
**One-liner:** Scheduled PDP screenshots on Amazon / Walmart / Shopify that detect price + image violations, package them as Attested Evidence Packs, and emit exhibit-ready PDFs for brand ops and agencies.  
**Depends on:** [Attested Evidence Packs](./monetization-attested-evidence-packs.md) (AEP) — Listing Sentry is the **vertical monitor + workflow layer**; AEP is the **evidence substrate**.  
**Related:** [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) · ForgeKit screenshot/PDF APIs · [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md) §6 (Enterprise Compliance Tier)

> **Positioning rule (non-negotiable):** Sell *tamper-evident, independently verifiable violation exhibits* for channel enforcement and retailer outreach. **Do not** claim “court-admissible,” Amazon/Walmart ToS compliance of scraping methods, or outcome guarantees on seller removals. Affidavits and managed enforcement are **non-goals for MVP**.  
> **Scope rule:** Do **not** build a full pricing-intelligence / digital-shelf suite. Monitor **customer-supplied listing URLs** (or ASIN/item IDs resolved to public PDPs), compare against **customer-supplied MAP / image baselines**, and emit evidence. Matching 1,000 retailers and competitive assortment analytics are competitor territory — not ours.

---

## Table of contents

1. [The bet](#1-the-bet)
2. [Why this wins](#2-why-this-wins)
3. [Competitor matrix + URLs](#3-competitor-matrix--urls)
4. [Product architecture](#4-product-architecture)
5. [API shape](#5-api-shape)
6. [Revenue model](#6-revenue-model)
7. [MVP vs non-goals](#7-mvp-vs-non-goals)
8. [30 / 60 / 90 day plan](#8-30--60--90-day-plan)
9. [GTM — brand ops & agencies](#9-gtm--brand-ops--agencies)
10. [Risks (incl. marketplace ToS)](#10-risks-incl-marketplace-tos)
11. [Acceptance & kill criteria](#11-acceptance--kill-criteria)
12. [Open questions](#12-open-questions)

---

## 1. The bet

Brand ops and marketplace agencies already buy **price alerts**. What they still assemble by hand is **defensible visual proof**: a full-page PDP capture showing the price, seller chrome, main image, and URL — hashed, timestamped, and attached to a violation notice.

ForgeKit already owns the capture stack (screenshot + PDF). AEP (Lead/portfolio #4 adjacency) adds tamper-evident packaging. **Listing Sentry** productizes the missing middle:

```
Watchlist (SKU + MAP floor + image baseline + PDP URLs)
        ↓ schedule / on-demand
Capture PDP (Amazon | Walmart | Shopify storefront)
        ↓ extract advertised price + main image hash
Compare vs policy
        ↓ on violation only (or always archive)
AEP pack + exhibit PDF + webhook / Slack / email
```

**What we are not betting on:** becoming Import.io / Intelligence Node / MetricsCart — i.e. enterprise digital shelf, Buy Box economics, 150–200+ retailer coverage, unauthorized-seller graphing, or managed enforcement retainers.

**What we are betting on:** becoming the **evidence backend + lightweight MAP sentry** that mid-market brands and agencies bolt onto existing workflows — at API-native prices, with exhibits good enough for enforcement emails and counsel review queues.

---

## 2. Why this wins

| Factor | Signal |
|--------|--------|
| **Wedge clarity** | Competitors sell “MAP platform.” We sell “scheduled PDP → attested exhibit.” Narrower = shippable; same buyer pain (proof). |
| **AEP leverage** | Evidence is the scarce part of enforcement. Screenshot SaaS and MAP scrapers both weak on RFC 3161 / signed manifests; AEP closes that gap. |
| **Unit economics** | Chromium capture + storage is ForgeKit’s core COGS. MAP SaaS prices $99–$5K+/mo for data platforms; our monitor SKU can sit $49–$299/mo + pack credits. |
| **ICP adjacency** | AEP design-partner #1 is MAP ops; Listing Sentry is the product they actually want to *run daily*. |
| **Agency multiplier** | Agencies monitor many client catalogs; white-label exhibit PDFs + multi-workspace = ARPU expansion (overlaps [agency visual monitor](./agency-white-label-visual-monitor.md) research). |
| **Honest non-compete** | Priceva/MetricsCart/Brand Alignment win on breadth + enforcement. Canary/SentryKit/AmzMonitor win on cheap alerts. We win on **exhibit quality + API + attestation**. |
| **Portfolio fit** | #5 after foundation leads; gated on AEP MVP (or thin AEP subset shipped inside Sentry). Does not compete with agent ship verify or pSEO for eng bandwidth if sequenced correctly. |

### Why now

1. Marketplace price wars + gray-market leakage keep MAP programs mandatory for DTC/CPG brands.  
2. Enforcement emails without screenshots get ignored; with screenshots still get challenged on authenticity → attestation differentiates.  
3. Agent/commerce workflows (AEP chargeback adjacency) create a second buyer for the same pack format.  
4. ForgeKit already has capture + PDF + credits + webhooks; incremental product is **scheduler + extractors + policy engine + exhibit template**.

---

## 3. Competitor matrix + URLs

Sources retrieved **2026-09-04**. Prices change; treat as published floors / third-party reports, not quotes. Gaps are ForgeKit opportunities.

### 3.1 Summary matrix

| Vendor | Primary job | Public price floor | Evidence (screenshot / cert) | API | Amazon | Walmart | Shopify / other | Enforcement | Gap vs ForgeKit Listing Sentry |
|--------|-------------|-------------------|------------------------------|-----|--------|---------|-----------------|-------------|--------------------------------|
| **Priceva** | Price + MAP intelligence | Free Starter; Business **$99**; Pro **$199**; Ent contact | Product page snapshots on higher tiers; timestamped screenshots marketed for MAP | Export/API | Yes | Yes (e.g. Wayfair-class coverage claims) | Multi-site / multi-currency | Alerts + notice templates; not court packs | Broad PI platform; **MSRP page copies only on Enterprise**; weak attestation |
| **Brand Alignment** | Full-stack brand protection | **Quote-only** (custom / managed) | Timestamped screenshots; human-reviewed | Weak / sales-led (third parties: no public API) | Strong | Yes | 200+ marketplaces claimed | Managed removal + IP | Too heavy/expensive; not self-serve API |
| **MetricsCart** | MAP + Buy Box + enforcement | From **~$300/mo** (vendor blog) | Timestamped evidence | Platform | Yes | Yes | 100–150+ retailers claimed | Tiered enforcement workflows | Mid-market floor too high for API wedge; digital-shelf heavy |
| **SentryKit** | Amazon listing / Buy Box alerts | Starter **$19**; Pro **$49** base (+ storefronts) | Alert-centric; not forensic exhibits | **Yes** (REST + webhooks on all plans) | **Yes** (SP-API / SQS push) | Limited / Amazon-first | Amazon marketplaces | Notice templates; seller profiles on Pro | Best cheap Amazon alert peer; **no attested PDF exhibits** |
| **AmzMonitor** | Amazon listing + MAP alerts | Let’s Meet **$12** → Diamond **$200**/mo (ASIN ladder) | Reports + alerts; screenshot evidence **not** core product | Limited | Yes (poll 2–24h) | No (Amazon-only) | No | Alerts + Excel MAP report | Cheap Amazon MAP alerts; **no multi-channel, weak proof** |
| **Canary** ([justcanary.com](https://justcanary.com/)) | AI PDP change tracker | Free 3 monitors; Growth **$19**; Scale **$59** | Change timelines / AI summaries; not legal packs | Scale: webhooks + API | Yes | Yes | Yes + any URL | Alerts only | Closest **UX** for “watch PDP”; **no MAP policy engine / exhibits** |
| **Kvetoiq** | Managed ecommerce data + MAP alerts | **Custom quote** (services) | Timestamped evidence in managed workflows | Delivery via API/webhooks (project-scoped) | Yes | Yes | Multi-source | Review queues | Services economics; not productized self-serve |
| **Intelligence Node** | Enterprise price + MAP intelligence | Min project **~$5K/mo**; custom modular | Digital violation capture (screenshot) | Enterprise feeds | Yes | Yes | 1400+ categories / global | Alerts + matching SLA claims | Wrong ACV band; full PI suite |
| **AEP peers** (Captureze, GoScreen Witness) | Evidence / scheduled capture | **$19–$149**/mo bands | SHA-256 / RFC 3161 certificates | Strong (GoScreen) | Via URL | Via URL | Via URL | None | Evidence without MAP policy / marketplace extractors |
| **Brand Protector** (adjacent) | Brand protection incl. MAP | MAP in **$199/mo** plan | Screenshots + price history | Self-serve CSV | Yes | Yes | eBay + Google Shopping | Opt-in funnels | Useful price anchor; counterfeit-first |

### 3.2 Priceva

- **Sites:** [priceva.com](https://priceva.com/) · [MAP monitor](https://priceva.com/map_monitor) · [Pricing](https://priceva.com/subscription)
- **Pricing (published):**

  | Plan | Monthly | Checks / mo | Sites | Notes |
  |------|---------|-------------|-------|-------|
  | Starter | Free | ≤6,200 | ≤20 | MAP/MSRP comparison yes; page snapshots no |
  | Business | **$99** | 35,000 | ≤30 | Overage ~$0.0029/check |
  | Pro | **$199** | 100,000 | ≤40 | Overage ~$0.002/check; snapshots on higher feature sets |
  | Enterprise | Contact | Custom (700K+) | Custom | **MSRP/MAP page copies saving** called out at Ent |

- **Features:** MAP/MSRP, marketplace monitoring, anti-bot sites, alerts, CSV/XML/JSON export, cart price (higher tiers), matching services, multi-currency.
- **Evidence:** Timestamped screenshots when price &lt; MAP (marketed); full page-copy archive gated upmarket.
- **Gap:** Intelligence platform tax. ForgeKit undercuts on **attested exhibit packaging** and API-native packs; does not try to match check volume or auto-matching services.

### 3.3 Brand Alignment

- **Sites:** [brandalignment.com](https://www.brandalignment.com/) · [MAP software](https://www.brandalignment.com/map-monitoring-software/) · [Comparison](https://www.brandalignment.com/marketplace-brand-protection-comparison/)
- **Pricing:** Quotation-based; 7-day free trial (vendor marketing); managed services optional.
- **Claims:** Up to **8×/day** scans; **200+** marketplaces; Buy Box; seller investigation; unauthorized seller removal; screenshot evidence; human-reviewed workflows.
- **Gap:** Sales-led full-stack. ForgeKit is **self-serve evidence infrastructure**, not a replacement for managed brand protection retainers. Partner/embed opportunity later.

### 3.4 MetricsCart

- **Sites:** [metricscart.com/map-monitoring](https://metricscart.com/map-monitoring/) · [Amazon US](https://metricscart.com/map-monitoring-marketplaces/amazon-us/) · [Insights](https://metricscart.com/insights/map-monitoring-and-enforcement/)
- **Pricing:** Flexible plans **from ~$300/mo** (vendor content); scales with SKUs / retailers / workflows. Free “price erosion assessment” lead magnet.
- **Features:** SKU-level MAP; Amazon + Walmart + 100–150+ retailers; Buy Box; hidden coupons / Subscribe & Save / multipacks; unauthorized sellers; tiered enforcement; daily compliance reports.
- **Gap:** Correct mid-enterprise competitor. ForgeKit should **not** chase Buy Box analytics. Win as cheaper evidence add-on or agency toolkit underneath lighter brands that cannot afford MetricsCart.

### 3.5 SentryKit

- **Sites:** [sentrykit.com](https://sentrykit.com/) · [Pricing](https://sentrykit.com/pricing/) · [Alerts](https://sentrykit.com/alerts/) · [FAQ](https://sentrykit.com/frequently-asked-questions/)
- **Pricing:** Starter **$19/mo** (2 storefronts); Pro **$49/mo** base (5 storefronts, declining add-on storefront pricing); annual **−20%**; 14–30 day trial (marketing varies); unlimited ASINs.
- **Features:** 50+ Amazon listing signals; near-real-time via Amazon push/SQS (vendor claim); Buy Box / hijacker / margin; **REST API + webhooks included**; MAP notice templates; competitor seller profiles on Pro.
- **Gap:** Best-in-class **Amazon alert pipe**, weak **exhibit PDF / attestation / Walmart+Shopify PDP sentry**. Complement, not clone — optional future “ingest SentryKit webhook → ForgeKit exhibit” integration.

### 3.6 AmzMonitor

- **Sites:** [amzmonitor.com](https://amzmonitor.com/) · [MAP violation report](https://amzmonitor.com/amazon-map-violation-report) · pricing commonly listed at vendor `/price` (verify live)
- **Pricing (third-party consolidated, 2025–2026):**

  | Plan | Monthly | Rough ASIN cap (24h poll) |
  |------|---------|---------------------------|
  | Let’s Meet | **$12** | ~20 |
  | Bronze | **$20** | ~50 |
  | Silver | **$35** | ~100 |
  | Gold | **$60** | ~300 |
  | Platinum | **$110** | ~600 |
  | Diamond | **$200** | ~1,200 (faster poll options) |

- **Features:** MAP field per product; MAP Violation Report; email alerts; competing sellers; keyword ranks; **no Seller Central connection** (poll public pages).
- **Gap:** Amazon-only, poll-based, report-centric. Easy to beat on **multi-channel + exhibit quality**; harder to beat on $12 entry for Amazon-only sellers (different ICP — we want brand ops / agencies).

### 3.7 Canary (justcanary.com)

- **Site:** [justcanary.com](https://justcanary.com/)
- **Pricing:** Starter **$0** (3 monitors, 2h checks, 14d history); Growth **$19** (75 monitors, 10 min, Slack/Telegram, 3 seats); Scale **$59** (1,000 monitors, ~1 min, webhooks/API, 10 seats, 2y history); annual −20%.
- **Features:** AI PDP tracking — price, stock, reviews, description, promotions, search position; Amazon / Shopify / Walmart / eBay / Etsy / Target / any URL.
- **Gap:** Closest **product-page sentry UX**. No MAP floors, no image-hash policy, no attested exhibits. Steal: URL paste → schedule → alert. Differentiate: **policy engine + AEP exhibit PDF**.

### 3.8 Kvetoiq

- **Sites:** [kvetoiq.com](https://kvetoiq.com/) · [MAP alerts](https://kvetoiq.com/map-violation-alerts/) · [Brand protection](https://kvetoiq.com/brand-protection/)
- **Pricing:** Custom / managed data programs; no public SaaS ladder.
- **Features:** Catalog matching, policy rules, seller ID, multi-channel, timestamped evidence, compliance reports, webhook/API delivery.
- **Gap:** Services company shape. ForgeKit ships **productized self-serve**; may later white-label packs into Kvetoiq-class vendors (AEP GTM channel #3/#9).

### 3.9 Intelligence Node

- **Sites:** [intelligencenode.com](https://www.intelligencenode.com/) · [MAP solution](https://www.intelligencenode.com/solutions/by-need/map-monitoring-price) · [Pricing](https://www.intelligencenode.com/pricing/)
- **Pricing:** Subscription modular; **minimum ~$5,000/mo**; SKU × competitors × refresh rate; no free trial (demo/sales).
- **Features:** Claimed ~99% match accuracy; refresh as fast as **10 seconds**; zip-level; screenshot digital capture; unauthorized sellers; global multi-currency; full PI suite modules.
- **Gap:** Enterprise ACV. Do not compete on refresh rate or matching SLA. Position ForgeKit as **$49–$299 evidence sentry** for brands that will never buy IN.

### 3.10 Adjacent anchors (not in core list)

| Vendor | Note | URL |
|--------|------|-----|
| Price2Spy | Classic MAP + competitor price SaaS | [price2spy.com](https://www.price2spy.com/) |
| TrackStreet | MAP monitoring + enforcement narrative | [trackstreet.com](https://www.trackstreet.com/) |
| Import.io Aperture | Enterprise MAP workflows / 2026 roundups | [import.io MAP 2026](https://www.import.io/post/best-map-monitoring-software-2026) |
| MapAuthority | Amazon MAP *enforcement* (block below-MAP) | [mapauthority.com](https://www.mapauthority.com/) |
| Brand Protector | MAP in $199/mo brand-protection plan | [brandprotector.io/solutions/map-monitoring](https://brandprotector.io/solutions/map-monitoring) |
| Captureze / GoScreen / Stillio | Scheduled capture / certificates without MAP policy | See [AEP plan](./monetization-attested-evidence-packs.md) |
| Pricefy | MAP/MSRP in Business **$189** / Ent **$499** bands | [pricefy.io](https://www.pricefy.io/features/map-msrp-brand-monitoring) |

### 3.11 Competitive positioning map

```
                    Full pricing intelligence
                              ▲
              Intelligence Node · MetricsCart · Priceva Ent
                              │
         Brand Alignment (managed) · Kvetoiq (services)
                              │
         ─────────── FORGEKIT LISTING SENTRY ───────────
         (policy + schedule + AEP exhibits + API)
                              │
         Canary · SentryKit · AmzMonitor · Captureze
                              │
                    Cheap alerts / page watch
                              ▼
```

**Win zone:** right of “alerts only,” left of “enterprise PI,” up on **evidence quality**.

---

## 4. Product architecture

### 4.1 System layers

```
┌─────────────────────────────────────────────────────────────┐
│  Surfaces                                                    │
│  Dashboard · Agency workspaces · Slack/email · MCP/x402     │
├─────────────────────────────────────────────────────────────┤
│  Listing Sentry domain                                       │
│  Catalog · Policies · Monitors · Violations · Exhibits       │
├─────────────────────────────────────────────────────────────┤
│  Extractors (per channel)                                    │
│  Amazon PDP · Walmart PDP · Shopify product JSON/HTML        │
├─────────────────────────────────────────────────────────────┤
│  Capture runtime (existing ForgeKit)                         │
│  Screenshot · PDF print · viewport/UA · geo proxy (later)    │
├─────────────────────────────────────────────────────────────┤
│  Attested Evidence Packs                                     │
│  Manifest · SHA-256 · RFC 3161 · cert PDF · /verify          │
├─────────────────────────────────────────────────────────────┤
│  Platform                                                    │
│  Jobs · credits · webhooks · retention · SSRF / ToS controls │
└─────────────────────────────────────────────────────────────┘
```

### 4.2 Core objects

| Object | Purpose |
|--------|---------|
| **Workspace** | Brand or agency account; billing boundary |
| **CatalogItem** | SKU / UPC / ASIN / customer `external_id`; display name |
| **Policy** | `map_price` (money + currency), optional promo windows, image baseline (URL or hash), severity rules |
| **ListingTarget** | Channel + public URL (or channel ID → resolved URL); locale / marketplace |
| **Monitor** | Cron cadence (e.g. 6h / 12h / 24h), enabled extractors, always-archive vs violation-only |
| **Observation** | One capture result: observed price, currency, main image hash, seller label (best-effort), final URL, HTTP status, artifact refs |
| **Violation** | Policy delta: price below MAP and/or image mismatch beyond threshold |
| **Exhibit** | AEP pack_id + rendered exhibit PDF + shareable verify URL |

### 4.3 Detection rules (MVP)

1. **Price violation:** `observed_advertised_price < map_price` (same currency; refuse silent FX — require customer currency match or explicit convert flag later).  
2. **Image violation:** perceptual / SHA of primary PDP image vs baseline; threshold configurable (exact hash MVP; pHash Phase 2).  
3. **Listing unavailable / redirected:** soft event (not MAP violation) — optional alert.  
4. **Extraction failure:** retry + mark `needs_review` (do not auto-accuse).

**Explicitly deferred:** landed price (shipping + tax), hidden coupons, Subscribe & Save, cart-only prices, Buy Box winner graphs, unauthorized-seller identity resolution beyond visible seller string.

### 4.4 Channel strategy

| Channel | MVP approach | Notes |
|---------|--------------|-------|
| **Amazon** | Public PDP URL `/dp/{ASIN}` full-page screenshot + DOM/JSON-LD / visible price selectors | Prefer customer-supplied URL; optional ASIN→URL helper for `.com` only at first |
| **Walmart** | Public product URL capture + visible price | Expect harder anti-bot; budget retries / residential proxy Phase 2 |
| **Shopify** | Prefer `/products/{handle}.js` or Storefront HTML; screenshot for exhibit always | Cleanest extractor; great agency DTC wedge |

**Anti-bot posture:** best-effort public capture; document failure rates; never store customer Seller Central passwords; never claim ToS-safe scraping.

### 4.5 Exhibit PDF (violation packet)

Minimum pages:

1. **Cover** — brand, SKU, channel, violation type, MAP vs observed, capture UTC, pack_id, verify QR  
2. **PDP screenshot** — full-page or above-fold + scroll composite; redaction controls later  
3. **Certificate / CoC summary** — hashes, RFC 3161 status, tool version (AEP)  
4. **Optional appendix** — prior N observations sparkline (Phase 2)

Disclaimer footer on every page: *Tamper-evident capture package for operational enforcement. Not a legal opinion or affidavit.*

### 4.6 Dependency on AEP

| Path | When |
|------|------|
| **A** — AEP ships first | Listing Sentry calls `POST /evidence-packs` with `pack_type=map` |
| **B** — Thin AEP inside Sentry | Ship L1 pack (PNG+PDF+manifest+hash+TSA) only for sentry exhibits; full AEP API later |

**Recommendation:** Path B acceptable for 30-day spike if AEP blocked; still design schemas for Path A merge. Do not fork two certificate formats long-term.

---

## 5. API shape

Draft; align names with ForgeKit `/api/v1` conventions and AEP.

### 5.1 Catalog & policy

```http
POST /api/v1/listing-sentry/items
{
  "external_id": "SKU-1001",
  "title": "Widget Pro",
  "map_price": { "amount": "49.99", "currency": "USD" },
  "image_baseline_url": "https://cdn.brand.com/widget-pro-hero.jpg",
  "metadata": { "asin": "B0XXXX", "upc": "..." }
}

POST /api/v1/listing-sentry/items/{item_id}/targets
{
  "channel": "amazon",          // amazon | walmart | shopify | generic
  "url": "https://www.amazon.com/dp/B0XXXX",
  "marketplace": "US"
}

POST /api/v1/listing-sentry/monitors
{
  "item_id": "lsi_...",
  "target_ids": ["lst_..."],
  "cadence": "12h",             // 6h | 12h | 24h | cron
  "on_violation": {
    "create_exhibit": true,
    "retention_days": 90,
    "webhook_url": "https://customer.example/hooks/map"
  },
  "always_archive": false
}
```

### 5.2 Observations & violations

```http
GET  /api/v1/listing-sentry/monitors/{id}/observations?limit=50
GET  /api/v1/listing-sentry/violations?status=open
POST /api/v1/listing-sentry/violations/{id}/resolve
{ "note": "Seller corrected price", "status": "resolved" }

POST /api/v1/listing-sentry/targets/{id}/check   // on-demand
```

### 5.3 Violation / exhibit payload (webhook)

```json
{
  "event": "listing_sentry.violation.opened",
  "violation_id": "lsv_...",
  "item": { "id": "lsi_...", "external_id": "SKU-1001" },
  "channel": "amazon",
  "url": "https://www.amazon.com/dp/B0XXXX",
  "map_price": { "amount": "49.99", "currency": "USD" },
  "observed_price": { "amount": "39.99", "currency": "USD" },
  "delta": { "amount": "-10.00", "pct": -20.0 },
  "image": { "status": "mismatch", "baseline_sha256": "...", "observed_sha256": "..." },
  "observation_id": "lso_...",
  "exhibit": {
    "pack_id": "aep_...",
    "certificate_url": "...",
    "exhibit_pdf_url": "...",
    "verify_url": "https://useforgekit.dev/verify/aep_...",
    "archive_url": "..."
  },
  "captured_at": "2026-09-04T16:00:00.000Z",
  "disclaimer": "Tamper-evident capture package. Not a legal opinion or affidavit."
}
```

### 5.4 Agent / MCP surface (optional Phase 2)

- MCP tool: `forgekit_listing_sentry_check` — on-demand PDP check + exhibit  
- x402: pay-per-check for agent brand-protection bots (distribution, not primary GTM)

---

## 6. Revenue model

### 6.1 Packaging

| SKU | Price | Includes | Overage |
|-----|-------|----------|---------|
| **Sentry Starter** | **$49/mo** | 25 listing targets, 2 checks/day avg (~1.5K checks/mo), violation exhibits included up to 40 packs/mo, 90d retention | +$0.04/check; +pack credits |
| **Sentry Growth** | **$149/mo** | 150 targets, ~10K checks/mo, 200 packs/mo, 365d, Slack + webhooks, 3 seats | Lower unit overage |
| **Sentry Agency** | **$299/mo** | 500 targets across **10 workspaces**, white-label PDF footer, 500 packs/mo, priority queue | Seat add-ons |
| **PAYG / API** | Credits | On-demand checks + exhibits without sub | Align with AEP credit table (~20–35 credits/exhibit) |
| **Enterprise** | Quote | SSO, DPA, 7y retention, custom cadence, VPC later | AEP Enterprise Compliance adjacency |

Annual: **−20%** (match Canary/SentryKit market habit).

### 6.2 Unit economics (targets)

| Component | Assumption | Note |
|-----------|------------|------|
| Capture COGS | Existing screenshot economics | Dominant cost |
| AEP seal | Near-zero TSA + storage | Watch DigiCert ToS / rate limits |
| Extraction | CPU trivial vs Chromium | |
| Gross margin target | **≥70%** on Steady Growth | Kill if &lt;50% after proxy costs |

### 6.3 Year-1 revenue scenarios (honest)

| Scenario | Paying accounts | Mix | ARR |
|----------|-----------------|-----|-----|
| Conservative | 15 × $149 | Mostly Growth | ~$27K |
| Base | 40 × blended $180 | Starter+Growth+2 Agency | ~$86K |
| Upside | 80 × $200 + PAYG | Agency-led | ~$200K+ |

**Passive quality:** ★★★★ after monitors are sticky — churn risk if false positives high or Amazon blocks captures.

### 6.4 Portfolio role (#5)

Does not displace #1–#3 cash engines. Compounds #4 AEP (increases pack volume). Shares GTM DNA with agency white-label research. Best sequenced **after AEP design partners validate exhibit demand**, or as thin-AEP spike if a MAP design partner leads.

---

## 7. MVP vs non-goals

### 7.1 MVP (ship)

- [ ] Workspaces + API keys metering  
- [ ] Catalog items with MAP price + optional image baseline  
- [ ] Listing targets: Amazon.com PDP URL, Walmart.com PDP URL, Shopify product URL  
- [ ] Monitors: 12h / 24h cadence + on-demand check  
- [ ] Extract advertised price (best-effort) + primary image hash  
- [ ] Open violation on price and/or image mismatch  
- [ ] Auto-create exhibit: full-page screenshot + exhibit PDF + AEP-lite or AEP pack  
- [ ] Webhook + email on new violation  
- [ ] Dashboard: open violations, last observation, download exhibit  
- [ ] Public verify link for pack  
- [ ] SSRF protections, robots/ToS mode flags, rate limits, failure taxonomy  
- [ ] Honest marketing copy (no court-admissible / no ToS-safe claims)

### 7.2 Explicit non-goals (do not build)

- Full **pricing intelligence** / competitor assortment / price index products  
- **Buy Box** ownership analytics and revenue-at-risk models  
- **150–200+ retailer** coverage or Google Shopping spider  
- Managed **enforcement** (sending notices to sellers on customer’s behalf) as a service  
- Unauthorized seller **investigations**, test buys, supply-chain tracing  
- Seller Central / Partner API credential vaulting  
- Cart-price / coupon / Subscribe & Save deep detection (Phase 3+)  
- Affidavits, notary, “court-ready” claims  
- Repricing engines  
- Counterfeit visual AI at marketplace scale  
- Guaranteed removal rates

### 7.3 Phase 2 / later

- pHash / logo region image diffs; hero-image swap detection UX  
- Promo calendar (suppress alerts during authorized sales)  
- Agency white-label domain + multi-client report digest  
- Residential geo proxies for hard targets  
- Ingest webhooks from SentryKit / Canary → mint exhibits  
- Walmart CA / Amazon EU marketplaces  
- Slack interactive resolve  
- Embed as evidence backend for Priceva-class tools (partner)

---

## 8. 30 / 60 / 90 day plan

### Days 0–30 — Spike + design partners

**Goal:** Prove capture→extract→exhibit loop on 3 channels with ≥2 design partners.

| Workstream | Deliverable |
|------------|-------------|
| Extractors | Amazon.com, Walmart.com, Shopify product URL → `{price, currency, image_url, image_sha256, seller?}` |
| Capture | Reuse ForgeKit screenshot; full-page PDP presets (wide desktop) |
| Exhibit | 2–3 page PDF template + hash manifest (AEP-lite OK) |
| API | Items, targets, on-demand `check`, webhook stub |
| GTM | Outreach to 20 MAP ops / agencies; close **2** design partners (free 90d) |
| Metrics | Extraction success rate, false positive rate on partner catalogs |

**Exit 30:** Partners running ≥50 targets; ≥1 real enforcement email sent using our exhibit (self-reported).

### Days 31–60 — Productize monitors

| Workstream | Deliverable |
|------------|-------------|
| Scheduler | Durable jobs (12h/24h), backoff, per-channel concurrency caps |
| Violations | Open/resolve states, dedupe window (e.g. don’t reopen same delta for 24h) |
| Billing | Starter $49 / Growth $149 Stripe; credit overage |
| Dashboard | Violation inbox + exhibit download |
| AEP merge | Swap AEP-lite for full AEP if AEP MVP live |
| Hardening | Proxy experiment on Walmart failure cohort; document ToS risk page |

**Exit 60:** 5 paying or committed pilots; extraction success ≥85% on Shopify, ≥70% Amazon, ≥55% Walmart (or Walmart marked “best effort” in UI).

### Days 61–90 — Agency + retention

| Workstream | Deliverable |
|------------|-------------|
| Agency SKU | Multi-workspace, white-label PDF footer |
| Digests | Weekly PDF/CSV compliance summary |
| Image policy | Configurable mismatch threshold; baseline refresh |
| GTM | Case study (anonymized); pSEO landing: “MAP evidence API” / “Amazon MAP screenshot monitor” |
| Ops | Runbook for extractor breakage; channel status page |

**Exit 90:** See [acceptance criteria](#11-acceptance--kill-criteria).

---

## 9. GTM — brand ops & agencies

### 9.1 Primary ICPs

| ICP | Why they buy | Message |
|-----|--------------|---------|
| **Brand ops / channel ops** at DTC/CPG ($5–100M) | Need proof for retailer / seller emails without $300–$5K MAP suites | “MAP floor in, exhibit PDF out — API or dashboard.” |
| **Marketplace / Amazon agencies** | Multi-client monitoring; billable proof artifacts | “White-label exhibits per client workspace.” |
| **Boutique brand-protection consultancies** | Replace manual screenshot rituals | “Attested packs under your process.” |
| **No-code MAP tool builders** | Need evidence backend | “Embed ForgeKit exhibits; keep your UI.” |

### 9.2 Anti-ICP (MVP)

- Fortune 50 digital-shelf teams (Intelligence Node territory)  
- Sellers who only want $12 Amazon hijacker alerts (AmzMonitor/SentryKit)  
- Law firms needing affidavits (Page Vault)  
- Anyone requiring Seller Central write access / proactive price blocking (MapAuthority)

### 9.3 Channels

1. **AEP design-partner spillover** — convert MAP ops leads into Listing Sentry  
2. **Outbound** — LinkedIn / email to “MAP Manager”, “Channel Operations”, “Amazon Agency” titles  
3. **Agency partnerships** — 15% referral or wholesale Agency SKU  
4. **Content / pSEO** — “MAP violation evidence”, “Amazon PDP screenshot API”, comparison pages vs Captureze (evidence) not vs Intelligence Node (PI)  
5. **Integrations narrative** — Zapier/Slack first; “works beside SentryKit” not “replaces MetricsCart”  
6. **Marketplace ToS-honest landing** — trust content reduces sales friction  
7. **Show HN / indie** only after demo GIF of exhibit PDF (avoid scraping drama in title)

### 9.4 First 10 design-partner targets (personas)

| # | Persona | Success metric |
|---|---------|----------------|
| 1 | MAP ops lead, multi-channel DTC | Time-to-first exhibit &lt;10 min; weekly open violations &lt; noise threshold |
| 2 | Amazon-focused agency (10–50 clients) | 3 client workspaces live; billable PDF in client report |
| 3 | Shopify-heavy brand (DTC + Amazon) | Shopify extractor &gt;90% success; Amazon secondary |
| 4 | Walmart brand team | Accepts “best effort” Walmart; still values exhibits when capture works |
| 5 | Brand protection analyst (image abuse) | Image mismatch catches hijacked main image |
| 6 | In-house counsel ops (light) | Uses verify URL in escalation packet |
| 7 | No-code MAP founder | Pays PAYG packs under their UI |
| 8 | European brand selling on Amazon.com | US marketplace only OK for MVP |
| 9 | Gray-market leakage case | Serial violator history across 30 days of exhibits |
| 10 | Existing ForgeKit screenshot customer | Upsell from ad-hoc shots → monitors |

### 9.5 Sales motion

- **Self-serve** Starter/Growth with calendar link for Agency  
- **Design partner:** free Growth for 90 days → convert at −20% annual  
- **Qualification:** Must have ≥20 PDP URLs they already check manually; must send enforcement emails today

---

## 10. Risks (incl. marketplace ToS)

### 10.1 Marketplace Terms of Service & access

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Amazon/Walmart block datacenter IPs | High | High | Retry/backoff; optional residential proxies (costed); Shopify-first GTM; disclose success rates |
| ToS / CFAA customer anxiety | Medium | High | Customer supplies public URLs; we capture as browser utility; legal review of Terms; **no** “authorized scraper” claims; offer lower cadence |
| HTML/selector drift breaks extractors | High | Medium | Observation `needs_review`; screenshot still valid for human review; canary fixtures per channel; status page |
| Marketplace changes PDP to defeat monitoring | Medium | Medium | Screenshot-first exhibits remain useful even if price parse fails |
| Proxy providers ToS / abuse | Medium | Medium | Vendor diligence; per-customer proxy keys later |

**Product principle:** An exhibit with a clear screenshot and failed parse is still valuable; a wrong auto-price accusation is worse. Prefer **human-in-loop** on low-confidence extractions.

### 10.2 Legal / marketing

| Risk | Mitigation |
|------|------------|
| “Court-admissible” / guaranteed enforcement | Ban language; inherit AEP disclaimer regime |
| Antitrust / Colgate doctrine advice | We are a tool; no legal advice on MAP policy design |
| Customer uses packs improperly | ToS + limitation of liability; insurance review with AEP |

### 10.3 Product / business

| Risk | Mitigation |
|------|------------|
| False positives destroy trust | Confidence scores; promo windows Phase 2; resolve UX |
| Competing with free Canary alerts | Sell exhibits + attestation, not “AI summaries” |
| AEP delay blocks launch | AEP-lite Path B |
| COGS blow-up on proxies | Cap Walmart concurrency; price Agency for proxy-heavy use |
| Scope creep into PI suite | Kill criteria + non-goals list; quarterly scope review |

### 10.4 Security

- SSRF allowlist discipline (existing ForgeKit patterns)  
- No storage of marketplace passwords  
- Artifact access via signed URLs; retention TTL  
- Webhook HMAC signatures  

---

## 11. Acceptance & kill criteria

### 11.1 Acceptance (ship / keep investing) — evaluate at day 90

Must hit **all** of:

1. **Design partners:** ≥3 active workspaces with ≥50 targets each OR ≥150 targets aggregate.  
2. **Revenue signal:** ≥$2K MRR committed **or** ≥5 written LOIs/pilots converting within 30 days.  
3. **Quality:** Shopify extraction success ≥90%; Amazon ≥70% on partner URLs; false-positive rate on price violations ≤10% (partner-audited sample of 100).  
4. **Exhibit utility:** ≥10 exhibits attached to real outbound enforcement/retailer emails (attested by partners).  
5. **Margin:** Blended gross margin ≥60% on Growth without heroic proxy spend.  
6. **Reliability:** Scheduler job success ≥99% (excluding upstream site blocks classified separately).

### 11.2 Kill / pivot — stop or narrow if any trigger

| Trigger | Action |
|---------|--------|
| Day 60: 0 design partners using weekly | Kill productization; keep AEP-only MAP pack fields |
| Amazon capture success &lt;40% for 30 days after proxy attempt | Drop Amazon from MVP marketing; Shopify+generic URL only |
| Walmart only works with proxies that destroy margin | Walmart = Enterprise add-on or cut |
| Partners only want Buy Box / 100+ retailers | Do not build; refer out; sell exhibits via API to them |
| Legal counsel flags unacceptable ToS risk for US marketing | Pivot to customer-browser extension capture (different product) or AEP on-demand only |
| Day 90 MRR &lt; $500 and no LOIs | Archive Listing Sentry; retain exhibit templates inside AEP |

### 11.3 Pivot options (preferred over zombie)

1. **Exhibits-only API** — no scheduler; Zapier + Canary/SentryKit as detection frontends  
2. **Shopify-only Listing Sentry** — best extractor economics; DTC agency wedge  
3. **Agency white-label visual monitor** — merge with [agency plan](./agency-white-label-visual-monitor.md) if MAP demand weak but PDF monitoring strong  

---

## 12. Open questions

1. Public name: Listing Sentry vs MAP Evidence Monitor vs channel-specific branding?  
2. Path A vs B for AEP dependency — which ships first given eng bandwidth?  
3. Is ASIN-only input worth MVP complexity vs URL-only?  
4. Image violation: exact hash MVP enough for partner #5, or is pHash mandatory?  
5. Should Agency SKU inherit white-label research from agency visual monitor, or stay MAP-specific?  
6. Residential proxy: ship behind feature flag at day 45 or wait for paid demand?  
7. Pricing: is $49 Starter high vs Canary $19 / SentryKit $19 — or correctly anchored to exhibit value?

---

## Appendix A — Glossary

| Term | Meaning |
|------|---------|
| **MAP** | Minimum Advertised Price — policy floor on *advertised* price (not always final sold price) |
| **PDP** | Product detail page |
| **Exhibit** | Customer-facing PDF + AEP pack used in enforcement outreach |
| **Observation** | Single scheduled/on-demand capture + extraction result |
| **Listing Sentry** | This product — scheduled policy monitor + exhibits |

## Appendix B — Relationship to other ForgeKit docs

| Doc | Relationship |
|-----|--------------|
| [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) | Substrate; MAP pack schema; design-partner #1 |
| [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) | Shared agency packaging / white-label PDF patterns |
| [monetization-agent-ship-verification.md](./monetization-agent-ship-verification.md) | Portfolio #1 — do not steal eng from ship-verify gates |
| [monetization-pseo-compounding.md](./monetization-pseo-compounding.md) | Portfolio #2 — Landing pages for MAP evidence SEO later |
| [monetization-benchmark-data.md](./monetization-benchmark-data.md) | Portfolio #3 — orthogonal |

## Appendix C — Research log

- Competitor pages fetched/searched 2026-09-04: Priceva, Brand Alignment, MetricsCart, SentryKit, AmzMonitor (third-party pricing consolidation), Canary (justcanary.com), Kvetoiq, Intelligence Node; adjacent Price2Spy, Brand Protector, MapAuthority, Import.io roundups.  
- Internal: AEP plan MAP §3.4; agency white-label research; todo ranking context.
