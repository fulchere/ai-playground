# Monetization — Influencer / FTC Disclosure Archive (Priority #7 / 10)

**Priority:** **#7 / 10** (new revenue portfolio, Sep 2026) — gated on Evidence Packs (#1) + agencies  
**Status:** Research complete (2026-09-04) — product plan / backlog  
**Product working names:** Disclosure Archive · **BioWatch Compliance** (ops nickname)  
**One-liner:** Timestamped, hash-sealed captures of **link-in-bio pages + sponsored landing pages** so brands and agencies can prove what was live when — without becoming an influencer CRM.  
**Related:** [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) · BioWatch (link-in-bio change monitor) · [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) · ForgeKit screenshot/PDF APIs

> **Positioning rule (non-negotiable):** Ship **tamper-evident web archives + disclosure heuristics on public URLs**. Do **not** claim "FTC compliant," "court-admissible," "penalty insurance," or that ForgeKit replaces counsel. Do **not** scrape Instagram/TikTok private graphs as the MVP wedge — that is where competitors burn ToS risk and where we lose.

---

## Table of contents

1. [The bet](#1-the-bet)
2. [Why this wins (and where it loses)](#2-why-this-wins-and-where-it-loses)
3. [Regulatory backdrop](#3-regulatory-backdrop)
4. [Competitor landscape + pricing](#4-competitor-landscape--pricing)
5. [Product architecture](#5-product-architecture)
6. [Revenue model](#6-revenue-model)
7. [MVP scope vs non-goals](#7-mvp-scope-vs-non-goals)
8. [30 / 60 / 90 day plan](#8-30--60--90-day-plan)
9. [GTM — agencies first](#9-gtm--agencies-first)
10. [Risks](#10-risks)
11. [Acceptance criteria & kill criteria](#11-acceptance-criteria--kill-criteria)
12. [Sequencing vs sibling products](#12-sequencing-vs-sibling-products)
13. [Appendix — source URL index](#appendix--source-url-index)

---

## 1. The bet

**Bet:** Brands and agencies will pay for a **defensible visual system of record** over the **web surfaces creators actually monetize** (Linktree / Beacons / Stan / Later / custom bio hubs + campaign landing pages), packaged with Evidence Pack attestation — while social-post AI monitors (CreatorScore, CreatorCompli, VwD, CreatorIQ SafeIQ) fight over Instagram/TikTok scraping.

```
Creator posts sponsored content
        │
        ├── Social caption / Stories / Reels  → crowded AI monitors (NOT our MVP)
        │
        └── Link-in-bio + landing URLs         → ForgeKit Disclosure Archive
                │
                ├── BioWatch schedule + visual diff (change detection)
                └── Evidence Pack seal (hash + RFC 3161 + verify URL)
```

**Job to be done (buyer):**

> "When legal / a brand partner / a regulator asks whether we instructed, monitored, and can show what the campaign destination looked like on date T, I need a downloadable pack — not a spreadsheet of screenshots from someone's phone."

**ICP (paying):**

| Segment | Why they buy |
|---------|----------------|
| **Influencer / creator marketing agencies** (5–50 clients) | Multi-client proof packs for retainers; white-label PDFs |
| **Brand partnership / influencer ops** at DTC ($10–200M) | Audit trail for "we monitored" under Endorsement Guides |
| **Affiliate program managers** | Bio + landing disclosure presence for publisher hubs |
| **Boutique brand counsel / compliance consultants** | Cheap packs vs Page Vault On Demand for *public* URLs |

**Anti-ICP (defer):** AmLaw 100 eDiscovery; Fortune 500 CreatorIQ replacements; creator discovery/CRM buyers; anyone whose primary need is "score every Instagram Reel caption."

---

## 2. Why this wins (and where it loses)

### 2.1 Why it can win

| Factor | Signal |
|--------|--------|
| **Asset reuse** | ForgeKit already runs Browserless-backed screenshot + PDF. Attested Evidence Packs add hash / RFC 3161 / verify. Disclosure Archive is a **vertical pack schema + schedule**, not a new browser farm. |
| **Wedge competitors skip** | Social-post monitors optimize for captions, hashtags, platform "Paid Partnership" badges. They under-serve **destination pages** (bio hubs, offer landings) where affiliate CTAs and buried disclosures live. FTC guidance: a bio-only blanket disclosure does **not** cover individual endorsements — but bio/landing state is still critical **program evidence** (what links were offered, how commercial CTAs were labeled, when pages changed). |
| **ToS asymmetry** | Capturing **customer-supplied public URLs** (or pages they control) is closer to standard web archive than scraping Instagram Graph / unofficial APIs. Competitors' COGS and legal risk concentrate on social ingestion; ours concentrate on Chromium minutes we already sell. |
| **Agency economics** | Agency white-label visual monitor research already points at **$79–$199/mo** seats. Disclosure Archive rides the same multi-tenant + branded PDF motion with a sharper compliance story than "website changed." |
| **Penalty math sells the meeting** | Civil penalty ceiling **$53,088 per violation** (16 CFR § 1.98, 2025; carried into 2026 with no inflation adjustment). Even if Endorsement Guides themselves are not a trade-regulation-rule fine schedule for missing `#ad`, buyers treat that number as budget justification. Consumer Review Rule (effective Oct 21, 2024) adds **knowing-rule-violation** exposure for fake/false testimonials and related practices — adjacent fear that opens compliance budgets. |
| **Honest differentiation** | We refuse "court-admissible" and "we make you FTC compliant" marketing. That reduces regulatory risk **to ForgeKit** and attracts buyers burned by overclaiming tools. |

### 2.2 Where it loses (be honest)

| Loss mode | Reality |
|-----------|---------|
| **Not the primary disclosure surface** | FTC expects clear disclosures **on each endorsement**. Archiving Linktree is **necessary but not sufficient**. Product copy must say: destination archive + monitoring aid — not a substitute for post-level disclosure. |
| **Social AI incumbents own "FTC monitoring" SEO** | CreatorCompli, CreatorScore, Veriad, VwD, CreatorIQ own the category phrase. We win on **archive / evidence / bio-landing**, not on outranking "FTC influencer monitoring" head terms alone. |
| **Agencies may already "monitor" manually** | Screenshot-to-Drive is free until a dispute. Must prove time savings + chain-of-custody uplift in demos. |
| **If AEP slips** | Without Evidence Pack seals, this collapses into Stillio/Visualping — commoditized monitoring. **Gate:** ship Disclosure Archive only after AEP MVP is dogfoodable, or ship BioWatch-lite first and upsell seals. |

### 2.3 One-sentence strategy

**Own the attested archive of creator monetization URLs; rent social-post AI elsewhere; never become GRIN/CreatorIQ.**

---

## 3. Regulatory backdrop

Research date: 2026-09-04. Not legal advice. Re-verify before GTM claims.

### 3.1 Two different regimes buyers conflate

| Regime | What it is | Penalty story buyers hear | Relevance to our product |
|--------|------------|---------------------------|--------------------------|
| **FTC Endorsement Guides** (16 CFR Part 255) | Staff guidance on Section 5; **not** independently enforceable as a rule | Brands liable for failing to instruct / monitor / remediate undisclosed material connections; Notice of Penalty Offenses path for civil penalties in some cases | **Core buyer fear.** Guides require clear & conspicuous disclosures; bio-only blanket disclosures insufficient for posts; advertisers must monitor. |
| **Consumer Reviews and Testimonials Rule** (effective **Oct 21, 2024**) | Trade regulation rule; knowing violations → civil penalties | Up to **$53,088** per violation under 16 CFR § 1.98 (2025 amount; **no 2026 inflation adjustment** per OMB M-26-11) | **Adjacent.** Covers fake/false reviews & testimonials, review suppression, fake indicators of social influence, certain insider-review disclosures — **not** a general "missing `#ad` on Instagram" rule. Still drives compliance budget and sales conversations. |

**Critical honesty for marketing:**

- Competitors often imply "$53k per missing `#ad`." That conflates (a) inflation-adjusted **FTC Act / rule** civil penalty ceilings with (b) Endorsement Guide practices.  
- ForgeKit copy: *"Civil penalties for knowing rule violations can reach $53,088 per violation (16 CFR § 1.98). Endorsement Guide non-compliance is separately actionable under the FTC Act. This product helps you retain visual audit trails of campaign destinations — it does not determine legal compliance."*

### 3.2 What "good monitoring" looks like (buyer checklist)

From FTC Endorsement Guides FAQ + industry practice (Launchpoint / counsel blogs):

1. **Instruct** — contracts with approved disclosure language per platform  
2. **Monitor** — live posts + destinations checked on a cadence  
3. **Remediate** — documented asks to fix / pull non-compliant content  
4. **Audit trail** — what you approved, when you checked, what you saw  

**ForgeKit owns #4 for web destinations**, partially aids #2 for bio/landing surfaces, and exports artifacts that counsel can attach to #1/#3 workflows. We do **not** own contract CLM or creator messaging.

### 3.3 Link-in-bio specific norms

- Blanket "all links are affiliate" in an Instagram bio does **not** satisfy per-post endorsement disclosure.  
- Monetized bio links and landings should still label commercial CTAs clearly (ASA / FTC / UCPD adjacent expectations).  
- Agencies need proof of **what the hub looked like during the campaign window** (link order, labels, dark patterns, missing "ad"/"paid" labels on buttons).  
- Creators edit Linktree constantly → **scheduled BioWatch + change-triggered Evidence Pack** is the product motion.

---

## 4. Competitor landscape + pricing

Sources retrieved 2026-09-04. Prices change; treat as published floors / third-party reports.

### 4.1 Positioning map

```
                    Social-post AI depth
                           ▲
                           │
          CreatorIQ+SafeIQ ●
                           │
                     VwD ● │
              Veriad ●     │
        CreatorScore ●     │  CreatorCompli ●
                           │
        ───────────────────┼──────────────────► Web archive / evidence depth
                           │
                           │         ● Stillio / Snapshot Archive
                           │              ● Captureze / GoScreen Witness
                           │                   ★ ForgeKit Disclosure Archive
                           │                     (BioWatch + AEP)
```

| Vendor | Primary job | Capture of bio/landings? | Evidence / CoC? | ICP |
|--------|-------------|--------------------------|-----------------|-----|
| **CreatorScore** | Creator risk score + FTC disclosure rate | Weak (social-first) | SHAP audit trail on scores, not web CoC | Brands / agencies vetting roster |
| **CreatorCompli** | Caption/post FTC scan + badges | Weak | "Legal documentation" add-on PDF | Creators + brands + agencies |
| **Veriad** | AI marketing compliance / influencer monitoring | Social + brand guidelines | Compliance reports | Enterprise marketing/legal |
| **VwD** | Creator risk intelligence API (FTC/FINRA/FDA) | Social history | Compliance timeline API | Brands / platforms embedding API |
| **CreatorIQ SafeIQ** | Enterprise brand safety inside creator OS | Post-level multimodal | Enterprise SoR, not cheap packs | Fortune-scale programs |
| **Stillio / Snapshot Archive** | Scheduled page archive | **Yes** | Timestamps; weak forensic seal | Marketing / ops |
| **GoScreen / Captureze / AEP** | Attested screenshot packs | **Yes** if URL given | Hash + TSA / cert | Devs / brand / MAP |
| **ForgeKit Disclosure Archive** | Attested bio + landing archive + agency UX | **Yes (core)** | Via AEP | Agencies / brand ops |

### 4.2 CreatorScore

- **Sites:** [creatorscore.io](https://creatorscore.io/) · [FTC compliance](https://creatorscore.io/ftc-compliance) · [Pricing](https://creatorscore.io/pricing) · [Agencies](https://creatorscore.io/for-agencies)
- **Model:** Per-creator, no seat tax.  
- **Published prices:**

  | SKU | Price |
  |-----|-------|
  | CreatorScore (one-time or recurring) | **$9.99** / creator |
  | Monitoring Watchdog | **$9.99/mo** / creator |
  | Quick Background Check | **$19.99** one-time |
  | Verified Social Background Check (OAuth) | **$29.99** one-time |
  | Volume | 51–200 → $8.99; 201–500 → $7.99; 500+ custom + API |

- **FTC angle:** Hashtag / platform-native / verbal disclosure detection; placement quality; disclosure rate feeds Community Trust agent; **knockout** if disclosure rate &lt;10% → score capped at 35/100 (requires verified brand-ad data).  
- **Gap we exploit:** No Evidence-Pack-grade archive of Linktree/landings; scoring ≠ destination CoC.

### 4.3 CreatorCompli

- **Sites:** [creatorcompli.com](https://www.creatorcompli.com/) · [Pricing](https://www.creatorcompli.com/pricing)
- **Model:** Scan quotas + creator/brand/agency tiers; annual ~15–20% off.  
- **Published prices (selected):**

  | Tier | Price | Capacity |
  |------|-------|----------|
  | Creator Free | $0 | 5 lifetime scans |
  | Creator Starter / Basic / Pro | **$10 / $29 / $59**/mo | 15 / 50 / 150 scans/mo |
  | Brand Starter / Pro | **$399 / $1,299**/mo | 25 / 100 creators; 1.5K / 8K scans |
  | Agency Starter / Pro | **$599 / $2,199**/mo | 50 / 200 creators; 2.5K / 12K scans |
  | Enterprise | Custom | SSO, SLA, legal-ready reports |
  | Add-ons | Deep review **$25**; historical audits **$49–$199**; legal doc pack **$149**; custom ruleset **$99/mo** |

- **Positioning:** Two-stage AI (sponsorship intent → Endorsement Guides citations); penalty exposure math using **$53,088**; creator badges.  
- **Gap:** Caption-first; expensive agency SKUs; we undercut on **destination archive** at Stillio-like ARPU with AEP seals.

### 4.4 Veriad

- **Sites:** [veriad.com](https://www.veriad.com/) · [Influencer compliance](https://www.veriad.com/use-cases/influencer-compliance)  
- **Model:** YC W26; AI compliance officer for brand/legal/regulatory guidelines; influencer disclosure detection (#ad / #sponsored, prominence); Instagram / TikTok / YouTube+.  
- **Pricing:** Demo / custom. Third-party aggregators cite "from ~$49/mo" inconsistently — **treat as unverified**; expect mid-market → enterprise quotes.  
- **Gap:** Content compliance engine, not attested web archive. Partner/embed opportunity later (they flag posts; we seal destinations).

### 4.5 VwD (Viewed)

- **Sites:** [vwd.ai](https://vwd.ai/) · [API docs](https://apidocs.vwd.ai/) · [Compliance API](https://apidocs.vwd.ai/apis/x-ray-compliance)  
- **Model:** Creator risk intelligence — historical + real-time; FTC / FINRA / FDA / TTB frameworks; **API-first** (token pricing claimed).  
- **Compliance keys:** e.g. `FTC_PARTNERSHIP`, `FTC_FALSE_CLAIMS`, `FTC_FALSE_ADVICE`, `FTC_COPPA`, `FTC_PRIVACY`.  
- **Founding narrative:** Co-founder story includes FTC pressure on undisclosed celebrity tweets (Microsoft / Seacrest era) → industry `#ad` norms.  
- **Gap:** Social risk graph; we do not compete on historical multimodal scans. Optional Phase 2: webhook from VwD "partnership risk" → ForgeKit destination pack.

### 4.6 CreatorIQ + SafeIQ

- **Sites:** [creatoriq.com](https://www.creatoriq.com/) · [SafeIQ launch](https://www.creatoriq.com/press/releases/creatoriq-introduces-safeiq-and-new-creatoriq)  
- **Model:** Full creator marketing OS (~1,300 orgs claimed); SafeIQ = AI-native brand safety / suitability (multimodal, brand-specific thresholds); available in-platform and standalone.  
- **Pricing (third-party; not public):** Entry often cited **~$30K–$36K/yr**; median ~**$38K–$40K**; enterprise **$50K–$200K+/yr**; annual contracts. SafeIQ typically module / add-on economics.  
- **Gap:** Wrong ACV and sales motion for ForgeKit. If an enterprise already has CreatorIQ, sell **API evidence packs** as plumbing under their workflow — not a rip-and-replace.

### 4.7 Adjacent archive / evidence peers (price anchors for *our* SKU)

| Vendor | Anchor | URL |
|--------|--------|-----|
| Stillio | $29 / $79 / $199 / $299+ scheduled archive | [stillio.com/pricing](https://www.stillio.com/pricing) |
| Snapshot Archive | $14–$129/mo | [snapshotarchive.com/pricing](https://snapshotarchive.com/pricing) |
| Captureze | $19 / $49 / $149 + SHA-256 cert | [captureze.com](https://captureze.com/) |
| GoScreen Immutable Witness | Platform $0–$79 + Witness credits | [goscreenapi.com/immutable-witness](https://goscreenapi.com/immutable-witness) |
| Page Vault On Demand | Social **$349+**; web **$199+** | [page-vault.com/pricing](https://www.page-vault.com/pricing/) |
| Agency visual monitor peers | $79–$199 agency seats | [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) |

### 4.8 Disclosure-monitoring SaaS pricing summary (for ForgeKit price setting)

| Band | Who | Monthly | Unit |
|------|-----|---------|------|
| Micro | CreatorScore watchdog | ~$10 | /creator |
| Creator self-serve | CreatorCompli | $10–$59 | /account scans |
| Mid brand | CreatorCompli Brand | $399–$1,299 | /25–100 creators |
| Agency | CreatorCompli Agency | $599–$2,199 | /50–200 creators |
| Enterprise OS | CreatorIQ | $2.5K–$16K+/mo equiv | annual quote |
| Web archive | Stillio / Snapshot | $29–$299 | /pages |
| **ForgeKit target** | Disclosure Archive | **$79–$249** agency · **$0.05–$0.15** attested pack | pages × cadence + AEP credits |

**Rule:** Price against **Stillio + AEP premium**, not against CreatorCompli Brand $399. Different category. Use CreatorCompli/CreatorIQ numbers only for **budget existence** proof in sales decks.

---

## 5. Product architecture

### 5.1 System sketch

```
┌─────────────────────────────────────────────────────────────┐
│  Agency Console (multi-client)                              │
│  clients → creators → watched URLs → alerts → packs         │
└─────────────┬───────────────────────────────────────────────┘
              │
              ▼
┌─────────────────────┐     ┌──────────────────────────────┐
│ BioWatch Scheduler  │────►│ Capture Worker (Browserless) │
│ cron / change-hook  │     │ screenshot + PDF + HTML opt  │
└─────────────────────┘     └──────────────┬───────────────┘
                                           │
              ┌────────────────────────────┼────────────────┐
              ▼                            ▼                ▼
     Visual Diff Engine          Disclosure Heuristics   AEP Sealer
     (pixel + DOM text)          (labels, affiliate      (SHA-256,
                                  patterns, CTA text)     RFC 3161,
                                                          Ed25519,
                                                          /verify)
              │                            │                │
              └────────────┬───────────────┴────────────────┘
                           ▼
                  Disclosure Archive Record
                  + ZIP + certificate PDF
                  + webhook / Slack / email
```

### 5.2 Core objects

| Object | Fields (draft) |
|--------|----------------|
| `Client` | agency_id, name, brand_logo (white-label) |
| `CreatorRef` | display_name, handles (optional strings — **not** a social graph) |
| `WatchTarget` | url, type=`link_in_bio` \| `landing` \| `other`, cadence, retention_days |
| `Capture` | artifacts, hashes, captured_at, viewport, http_status |
| `Diff` | change_score, regions, summary |
| `DisclosureFindings` | heuristic flags only (see §5.4) — **not** a legal determination |
| `EvidencePack` | AEP id, verify_url, retained_until |
| `AuditEvent` | append-only: created / captured / sealed / downloaded / shared |

### 5.3 API shape (draft)

Reuse AEP where possible; add watch layer.

```http
POST /api/v1/disclosure-watches
{
  "url": "https://linktr.ee/creator",
  "label": "Summer campaign bio",
  "client_id": "cli_...",
  "cadence": "daily",          // hourly|daily|weekly|on_demand
  "pack_on": ["schedule", "change"],
  "retention_days": 90,
  "heuristics": true,
  "webhook_url": "https://agency.example/hooks/fk"
}

POST /api/v1/disclosure-packs
{
  "url": "https://brand.example/creators/summer",
  "watch_id": "optional",
  "metadata": {
    "campaign_id": "SUMMER26",
    "creator_name": "Jane",
    "brief_url": "https://...",
    "expected_disclosure_terms": ["ad", "sponsored", "paid partnership"]
  }
}

GET  /api/v1/disclosure-watches/{id}/timeline
GET  /api/v1/disclosure-packs/{id}
GET  /verify/{pack_id}
```

MCP / x402 later: `forgekit_disclosure_pack` for agentic compliance ops (low Y1 revenue; good distribution).

### 5.4 Disclosure heuristics (MVP — conservative)

Run **only on captured page text / accessibility tree / link labels**, never claim CFR determination.

| Check | Pass signal (heuristic) | Fail / warn |
|-------|-------------------------|-------------|
| Commercial CTA density | Many shop / "buy" / affiliate-looking links | — |
| Adjacent disclosure language | Nearby "ad", "sponsored", "paid", "affiliate", "commission" | Commercial CTAs with **no** nearby disclosure string |
| Affiliate URL patterns | Known networks (Amazon, ShareASale, impact.com, Bitly→resolve optional) | Short links with no label |
| Dark-pattern warn | Tiny footer-only disclosure | Contrast / size heuristics if cheap |
| Change alert | Diff when disclosure block removed | Pack auto-fire |

**Explicit non-claim:** Heuristics produce `findings[]` with `severity` — customer / counsel decides.

### 5.5 BioWatch relationship

| Layer | BioWatch | Disclosure Archive |
|-------|----------|--------------------|
| Schedule + diff + Slack | Core | Uses BioWatch engine |
| Multi-client agency UX | Shared | Shared |
| AEP seal + verify | Optional upsell | **Default on pack_on** |
| Heuristics | Optional | Default on |
| Marketing story | "Know when the bio changed" | "Prove what the campaign destination looked like" |

**Implementation order preference:** BioWatch MVP (schedule/diff) → AEP seal → Disclosure heuristics + agency report templates. Do not fork two capture pipelines.

### 5.6 What we deliberately do **not** build (architecture)

- Instagram / TikTok unofficial scrapers or residential proxy farms for feeds  
- Creator CRM, payments, contracts, media kits, discovery  
- Full multimodal video transcript FTC engine (CreatorCompli / VwD territory)  
- Continuous WORM social archive (Pagefreezer / Smarsh)  
- Affidavit / notary service  

---

## 6. Revenue model

### 6.1 Packaging

| Plan | Price | Includes | Target |
|------|-------|----------|--------|
| **Disclosure Starter** | **$79/mo** | 15 watched URLs, daily cadence, 90d retention, 40 sealed packs/mo, email alerts | Solo brand ops / small agency |
| **Disclosure Agency** | **$149/mo** | 60 URLs, hourly option on 10, 365d retention, 200 packs/mo, 5 clients, white-label PDF, Slack | Core ICP |
| **Disclosure Scale** | **$249/mo** | 200 URLs, 600 packs/mo, 25 clients, API + webhooks, SSO-ready later | Multi-brand shops |
| **PAYG packs** | Credits / AEP pricing | On-demand sealed pack without watch | Counsel / one-offs |
| **Enterprise** | Custom | BYO retention, DPA, higher cadence, dedicated | Rare Y1 |

Align Agency $149 with [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) and Stillio Hot Shot / Big Shot bands; AEP premium justifies vs pure archive.

### 6.2 Unit economics (draft)

| Cost driver | Estimate | Note |
|-------------|----------|------|
| Chromium capture | existing ForgeKit COGS | Dominant |
| Storage (PNG+PDF ~1–5MB × retention) | low cents / mo / URL | Tombstone hashes forever |
| RFC 3161 | near-free → rate-limited | Fail closed if TSA down |
| Diff CPU | negligible | |
| Support | agency onboarding | Biggest soft cost |

**Target:** ≥70% gross margin on Agency plan at 50% URL utilization.

### 6.3 Revenue scenarios (Y1, honest)

| Scenario | Paying agencies | ARPU | MRR | Notes |
|----------|-----------------|------|-----|-------|
| Conservative | 8 | $120 | ~$1.0K | Design-partner heavy |
| Base | 25 | $149 | ~$3.7K | Agency GTM working |
| Optimistic | 60 | $180 | ~$10.8K | White-label + API |

Passive quality: ★★★★ once watches are sticky (deleting = losing audit history). Not ★★★★★ until AEP+watches compound with Evidence Pack horizontal sales.

### 6.4 Expansion revenue

1. Upsell sealed packs beyond quota (credits)  
2. Cross-sell generic AEP / MAP packs to same brand legal contacts  
3. Agency seat expansion (more clients)  
4. Later: embed API under Veriad / VwD / internal brand tools (wholesale)

---

## 7. MVP scope vs non-goals

### 7.1 MVP (ship this)

- [ ] Watch public URLs (link-in-bio + landing) with cadence  
- [ ] Full-page screenshot + PDF per capture  
- [ ] Visual diff + change webhook/email  
- [ ] One-click / auto **Evidence Pack** seal (hash + timestamp + `/verify`)  
- [ ] Conservative disclosure heuristics on page text  
- [ ] Agency multi-client folders + CSV/JSON export timeline  
- [ ] Branded PDF "Campaign Destination Archive" report (agency logo)  
- [ ] ToS + copy: monitoring aid / tamper-evident archive — **not** legal advice  

### 7.2 Explicit non-goals (do **not** become influencer CRM)

| Non-goal | Why |
|----------|-----|
| Creator discovery / influencer search | Crowded; wrong asset |
| Outreach, contracts, payments, gifting | GRIN / CreatorIQ |
| Fake-follower / audience quality scores | CreatorScore / HypeAuditor |
| Scraping IG/TikTok feeds for captions | ToS + COGS + competitors own it |
| "FTC Compliant" badge marketplace | Legal risk; CreatorCompli owns badge GTM |
| Affidavits / expert witness | Page Vault |
| Media kit builder | Unrelated |
| Campaign ROI / EMV analytics | Different buyer |

**Scope litmus test:** If a feature needs an Instagram login or a creator social graph, it is **out**. If it needs a URL and a clock, it is **in**.

### 7.3 Phase 2 (only after acceptance metrics)

- HTML snapshot + optional WARC for high-retention clients  
- Affiliate link resolver (expand shorteners) with cache  
- Partner webhooks from social monitors (VwD / CreatorCompli) → auto destination pack  
- Pre-publish: creator pastes draft landing URL for pack before go-live  
- EU/ASA rule packs as heuristic add-ons ($99/mo pattern from CreatorCompli)  
- Slack interactive remediation checklist (document "we asked creator to fix") — still not CRM

---

## 8. 30 / 60 / 90 day plan

**Gate:** Do not start Day 0 until Attested Evidence Packs can produce a verifyable ZIP for a public URL **or** explicitly decide BioWatch-only Phase 0 (diff without seal) with a dated decision memo.

### Days 0–30 — Dogfood BioWatch + seal

**Build**

- [ ] `disclosure_watches` + `disclosure_captures` schema  
- [ ] Scheduler (daily default) reusing screenshot pipeline  
- [ ] Diff v0 (perceptual hash / pixel % + full-page PNG pair)  
- [ ] Wire AEP sealer on `pack_on=schedule|change|manual`  
- [ ] Minimal dashboard: add URL, timeline, download pack  
- [ ] Heuristics v0: regex / term list for disclosure + affiliate patterns  
- [ ] Marketing page draft (honest copy) behind flag  

**Acceptance**

- 10 internal URLs watched 14 days without silent failures  
- Change on a Linktree test page → alert &lt;15 min of next check  
- Sealed pack verifies on `/verify` after intentional byte tamper → FAIL  
- Zero "FTC compliant" / "court-admissible" strings in UI  

### Days 31–60 — Agency UX + design partners

**Build**

- [ ] Multi-client workspaces + white-label PDF report  
- [ ] Slack + email alerts  
- [ ] API: create watch, list timeline, get pack  
- [ ] Stripe plans Starter / Agency  
- [ ] Recruit **5 agency design partners** (see §9)  
- [ ] Support macro: "Does this make us FTC compliant?" → approved answer  

**Acceptance**

- ≥5 agencies create ≥3 watches each  
- ≥3 download a pack for a real client campaign  
- ≥1 agency says they would replace Drive-folder screenshots  
- P95 capture success ≥95% on link-in-bio hosts (Linktree, Beacons, Stan, bio.site, later.com hubs)  

### Days 61–90 — GTM + kill/continue

**Build**

- [ ] Public pricing + docs + OpenAPI  
- [ ] SEO pages: "link in bio archive," "influencer landing page audit trail" (not generic "FTC software")  
- [ ] Overage credits + retention upgrade  
- [ ] Abuse review (URL allow/block, rate limits)  
- [ ] Decision memo: continue / pivot BioWatch-only / kill  

**Acceptance / kill:** see §11.

---

## 9. GTM — agencies first

### 9.1 Why agencies before brands

| Reason | Detail |
|--------|--------|
| Multiplies watches | One agency × N clients = N logos without N sales cycles |
| Already sells "compliance" | They need artifacts for brand QBRs |
| White-label PDF | Matches agency visual monitor research |
| CreatorCompli Agency starts at **$599/mo** | Room to sell destination archive at **$149** as complement, not replacement |
| CreatorScore pass-through economics | Agencies already mark up per-creator tools 15–20% — we can be a line item |

### 9.2 First 12 design-partner profiles

| # | Profile | Hook |
|---|---------|------|
| 1 | Micro influencer agency (beauty/fitness), 10–40 creators | Linktree chaos during launches |
| 2 | Talent manager bundling brand deals | Proof for brand legal |
| 3 | Shopify DTC in-house influencer lead (acts like mini-agency) | Landing pages per campaign |
| 4 | Affiliate agency running publisher hubs | Bio + landing disclosure labels |
| 5 | PR firm running gifted seeding | Destination pages change after embargo |
| 6 | Creator-economy law boutique (counsel) | Cheap packs vs Page Vault for public URLs |
| 7 | Performance creative shop running paid landings | Archive of offer pages |
| 8 | Agency already on Stillio | Upsell seals + heuristics |
| 9 | Agency using CreatorCompli for captions | "We'll archive destinations; you keep posts" partnership pitch |
| 10 | UGC ads agency | Landing proof for brand brand-safety reviews |
| 11 | International agency needing ASA-aware later | Soft EU expansion signal |
| 12 | ForgeKit existing screenshot customer in marketing vertical | Warm upsell |

### 9.3 Channel plan

1. **Outbound** — 50 agencies/week from Clutch / LinkedIn "influencer marketing agency" (personal demos, not spray)  
2. **Complement, don't conquer** — co-position with CreatorCompli / CreatorScore: they do posts; we do destinations  
3. **Content** — "What to save when legal asks about an influencer campaign" (playbook PDF)  
4. **Partner embeds** — offer wholesale API to 2 compliance tools  
5. **Community** — Agency-only Slack/Circle; not creator TikTok growth hacks  
6. **Conference** — skip CreatorIQ-tier booths Y1; do local agency mixers / webinars with counsel guest  

### 9.4 Sales narrative (30 seconds)

> "Post-level FTC tools watch captions. Your creators still push traffic through Linktree and landings that change weekly. We screenshot those destinations on a schedule, seal them with a timestamped evidence pack, and give your team a white-label timeline when a brand asks what was live."

### 9.5 Objection handling

| Objection | Answer |
|-----------|--------|
| "We already screenshot manually" | Manual lacks hash/TSA, multi-client search, change triggers, retention policy. |
| "CreatorCompli already covers FTC" | Different surface. Keep them for captions; add us for destinations. |
| "Is this legally sufficient?" | No tool is. We provide tamper-evident captures for counsel. |
| "Can you scrape Instagram?" | Intentionally no in MVP — ToS and reliability. Paste public post URLs if needed later as *page* captures only. |

---

## 10. Risks

### 10.1 Platform ToS / scraping (critical)

| Risk | Severity | Mitigation |
|------|----------|------------|
| Unofficial Instagram/TikTok scraping → ban, lawsuit, brittle COGS | **Critical** | **MVP ban.** No feed scrapers. Optional later: official APIs only, or customer-uploaded exports. |
| Capturing third-party bio pages may still conflict with target ToS | Medium | Customer represents authorization / legitimate interest; rate limits; robots mode; abuse mailbox |
| Linktree / Beacons anti-bot | Medium | Quality SLO; retry; record failure in audit log; never fake a successful pack |
| Short-link expanders hitting affiliate ToS | Low–Med | Optional Phase 2; cache; disclose in manifest |
| Logged-in captures | High | Out of scope (same as AEP) |

**Hard product rule:** Prefer URLs the brand/agency controls or that are public campaign destinations they were given in a brief. Document this in ToS.

### 10.2 Legal / marketing

| Risk | Mitigation |
|------|------------|
| Implying ForgeKit = FTC compliance | Banned phrases list; counsel review of `/disclosure` and `/evidence` |
| Conflating Consumer Review Rule fines with Endorsement Guide `#ad` gaps | Education block on marketing page (see §3.1) |
| Customer loses dispute / faces FTC inquiry and blames us | Limitation of liability; no outcome warranty; insurance review with AEP |
| Heuristic false positives → wrongful creator punishment | UI: "heuristic finding," require human confirm before export "violation" language |

### 10.3 Product / market

| Risk | Mitigation |
|------|------------|
| Buyers only want social caption AI | Kill criterion (§11); partner instead of build |
| Stillio "good enough" | Differentiate seals + agency UX + disclosure heuristics |
| AEP delay blocks launch | Ship BioWatch-only with clear "seal coming" or wait |
| Scope creep into CRM | Weekly scope litmus (§7.2); PM veto list |
| Agency churn after campaign season | Annual plans; retain archives as switching cost |

### 10.4 Technical

| Risk | Mitigation |
|------|------------|
| Flaky dynamic Linktree | Wait-for-network idle; settle time; multi-shot |
| TSA outage | Fail closed for "attested"; still store raw capture as uncertified |
| Storage growth | Retention SKUs; cold storage; tombstones |
| SSRF via watch URL | Existing ForgeKit SSRF controls; block metadata IPs |

---

## 11. Acceptance criteria & kill criteria

### 11.1 Ship / continue (must hit by end of Day 90)

| Metric | Threshold |
|--------|-----------|
| Design partners active | ≥5 agencies with ≥1 watch each |
| Paid conversion | ≥3 paying ($79+), or ≥$1.5K cumulative paid |
| Retention signal | ≥60% of Day-60 watches still active at Day 90 |
| Qualitative | ≥3 written quotes: "replaced Drive screenshots" or "used pack with brand legal" |
| Reliability | ≥95% successful captures on allowlisted bio hosts |
| Legal | Counsel-approved marketing page; banned-phrase lint clean |
| Scope | Zero Instagram scraper code in repo |

### 11.2 Kill / pivot triggers (any one is enough to stop)

| Trigger | Action |
|---------|--------|
| &lt;2 agencies will take a call after 40 qualified outreaches | **Kill** vertical; keep generic AEP + BioWatch as horizontal |
| Partners say destination archive is worthless without post scraping | **Pivot** to API wholesale only (embed under CreatorCompli-class tools) — no UI CRM |
| Capture success &lt;80% on top 5 bio hosts after 30 eng days | **Pause**; fix hosts or narrow to customer-owned landings only |
| Counsel says current claims/ToS unacceptable without &gt;$X insurance / redesign | **Pause** GTM until fixed |
| Scope creep: team building creator CRM features | **Hard reset** to URL+clock litmus; fire features |
| Cannibalization: burns eng that blocks AEP or ship-verify P0s | **Defer** this rank #7 until P0 monetization tracks clear |

### 11.3 Pivot options (ranked)

1. **BioWatch-only** — change monitoring for agencies, no FTC story (safer marketing)  
2. **Wholesale AEP** — sell packs to compliance SaaS as white-label infrastructure  
3. **Landing-only** — drop link-in-bio hosts if anti-bot wins; focus brand-owned campaign URLs  
4. **Full kill** — document learnings in `docs/done/` as research outcome; do not leave zombie SKU

---

## 12. Sequencing vs sibling products

| Product | Dependency | Order |
|---------|------------|-------|
| **Attested Evidence Packs** | Hard dependency for "archive" credibility | **Before** or parallel Week 0–4 |
| **BioWatch** | Shared scheduler/diff | Same codebase; Disclosure = BioWatch + heuristics + AEP defaults |
| **Agency white-label visual monitor** | Shared multi-client UX | Merge UX patterns; different marketing site sections |
| **Agent Ship Verification / pSEO** | Higher active priority in [todo/README.md](./README.md) | Disclosure Archive stays **backlog** until design partners committed |
| **Enterprise Compliance Tier** (runner-ups #6) | SOC2 etc. | Only if Agency Scale customers demand |

**Recommended portfolio stance:** Rank #7 is a **research-complete backlog bet**. Activate after AEP design partners exist **or** when an agency inbound explicitly asks for bio/landing proof packs.

---

## Appendix — source URL index

| Topic | URL |
|-------|-----|
| CreatorScore | https://creatorscore.io/ |
| CreatorScore FTC | https://creatorscore.io/ftc-compliance |
| CreatorScore pricing | https://creatorscore.io/pricing |
| CreatorCompli | https://www.creatorcompli.com/ |
| CreatorCompli pricing | https://www.creatorcompli.com/pricing |
| Veriad influencer | https://www.veriad.com/use-cases/influencer-compliance |
| VwD | https://vwd.ai/ |
| VwD API | https://apidocs.vwd.ai/ |
| VwD compliance API | https://apidocs.vwd.ai/apis/x-ray-compliance |
| CreatorIQ | https://www.creatoriq.com/ |
| SafeIQ press | https://www.creatoriq.com/press/releases/creatoriq-introduces-safeiq-and-new-creatoriq |
| FTC Consumer Reviews Rule Q&A | https://www.ftc.gov/business-guidance/resources/consumer-reviews-testimonials-rule-questions-answers |
| FTC Endorsement Guides FAQ | https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking |
| FTC 2025 civil penalty inflation | https://www.ftc.gov/news-events/news/press-releases/2025/02/ftc-publishes-inflation-adjusted-civil-penalty-amounts-2025 |
| 16 CFR § 1.98 | https://www.ecfr.gov/current/title-16/chapter-I/subchapter-A/part-1/subpart-L/section-1.98 |
| Stillio pricing | https://www.stillio.com/pricing |
| Snapshot Archive | https://snapshotarchive.com/pricing |
| Captureze | https://captureze.com/ |
| GoScreen Witness | https://goscreenapi.com/immutable-witness |
| Page Vault pricing | https://www.page-vault.com/pricing/ |
| AEP plan (internal) | [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) |
| Agency monitor plan (internal) | [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) |

---

*Research date: 2026-09-04. Re-verify competitor prices and 16 CFR § 1.98 amounts before pricing finalization or public penalty claims.*
