# Monetization — Weird Vertical Sentries (Priority #8 / 10)

**Priority:** **#8 / 10** (new revenue portfolio, Sep 2026) — JobReceiptSentry first; thin skins on AEP  
**Status:** Product plan / research backlog (2026-09-04)  
**Working name:** ForgeKit Sentries (vertical skins) · platform name stays ForgeKit  
**One-liner:** Thin, vertical-branded monitors that schedule captures and emit **Attested Evidence Packs** when pages change — not three separate companies.  
**Depends on:** [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) (AEP) · schedule / change-detect (AEP Phase 2) · ForgeKit screenshot/PDF  
**Related:** [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) · [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md)

> **Positioning rule:** Sentries sell *tamper-evident time-series receipts* of what a public page showed. Same AEP honesty rules apply — no “court-admissible,” no affidavits, no outcome warranties. Vertical copy must not promise lawsuit wins, franchise terminations, or ADR awards.

---

## Table of contents

1. [The bet](#1-the-bet)
2. [Inspiration — WeirdSideHustles → productized receipts](#2-inspiration--weirdsidehustles--productized-receipts)
3. [Vertical research](#3-vertical-research)
4. [Competitor matrix](#4-competitor-matrix)
5. [Architecture — one scheduler, three skins](#5-architecture--one-scheduler-three-skins)
6. [Revenue model per vertical](#6-revenue-model-per-vertical)
7. [Launch pick — ONE vertical first](#7-launch-pick--one-vertical-first)
8. [30 / 60 / 90 day plan](#8-30--60--90-day-plan)
9. [Risks (including brand)](#9-risks-including-brand)
10. [Acceptance criteria & kill switches](#10-acceptance-criteria--kill-switches)
11. [Sequencing vs other monetization tracks](#11-sequencing-vs-other-monetization-tracks)
12. [Source index](#12-source-index)

---

## 1. The bet

### Thesis

ForgeKit already (or shortly) owns the hard pieces:

1. **Capture quality** — screenshot + PDF
2. **Attestation** — hash + RFC 3161 + signed manifest + verify URL (AEP)
3. **Billing rails** — credits, Stripe, optional x402

What WeirdSideHustles-style operators sell by hand (takeout menu photos, receipt collecting, proof-of-attendance) is really **scheduled visual custody**. That maps cleanly to:

```
URL allowlist → cron / change-detect → Evidence Pack → webhook / ZIP / verify link
```

Vertical “Sentries” are **product skins + schemas + GTM**, not new browser fleets.

### What we are NOT betting

| Anti-bet | Why |
|----------|-----|
| Three separate SaaS companies | Shared COGS, shared trust brand, shared ops; splitting kills margin and focus |
| Structured scraping as the product | DoorDash/LinkedIn/odds APIs already own data; we own *proof of display* |
| Consumer side-hustle app | Low LTV, support hell, brand poison for a developer API company |
| “We help you sue X” marketing | Turns ForgeKit into a gotcha vendor; counsel will not recommend us |

### Platform + 1–2 MVPs (not three companies)

```
┌─────────────────────────────────────────────────────────┐
│                 ForgeKit Evidence Platform               │
│  capture · pack · TSA · verify · credits · retention     │
└───────────────────────────┬─────────────────────────────┘
                            │
              ┌─────────────┴─────────────┐
              │   Shared Schedule API      │
              │   monitors · diffs · hooks │
              └─────────────┬─────────────┘
           ┌────────────────┼────────────────┐
           ▼                ▼                ▼
     MenuSentry*      JobReceiptSentry   OddsFrameSentry*
     (defer / narrow)   ★ LAUNCH FIRST     (kill / later)
```

\*Second vertical only after JobReceiptSentry clears acceptance; OddsFrame likely never under ForgeKit brand.

**Company shape:** One legal entity, one API key, optional vanity landing pages (`/sentries/jobs`, later `/sentries/menus`). Do **not** incorporate MenuCo / JobCo / OddsCo.

---

## 2. Inspiration — WeirdSideHustles → productized receipts

r/WeirdSideHustles and adjacent “micro-proof” gigs cluster around the same job-to-be-done:

| Side hustle pattern | What buyers actually want | ForgeKit equivalent |
|---------------------|---------------------------|---------------------|
| Photograph takeout menus / boards for brands | Proof franchisee or competitor displayed X price | Scheduled storefront + delivery PDP packs |
| Collect receipts / shelf tags for MAP / mystery shop | Timestamped visual of advertised price | AEP with MAP-ish metadata (already in AEP plan) |
| Proof-of-attendance / “I was there” photos | Time-bound presence evidence | Out of scope (mobile / geo); do not chase |
| Manual “screenshot this before they change it” | Custody before deletion | Change-triggered pack + retention |

**Creative product insight:** The hustle is labor arbitrage on *attention + timing*. Software wins by removing labor, not by becoming a gig marketplace. Sell **always-on sentries** to the same buyers who would have hired Reddit posters.

**Honest limit:** Mystery-shop photo gigs often need *in-store* geo shots. Our wedge is **web-visible surfaces only** (`.com`, public delivery pages, public job posts, public odds boards). Do not pretend we replace field auditors.

---

## 3. Vertical research

### 3.1 Franchise / ghost-kitchen menu monitors (DoorDash + .com)

#### Problem

Multi-unit brands lose money and trust when:

- Franchisees unilaterally raise delivery prices vs brand bands
- Ghost / virtual brands drift menus, allergens, or photos across storefronts
- `.com` / app menus disagree with DoorDash / Uber Eats / Grubhub
- Promo overlays linger after national campaigns end

Actowiz-style case studies claim large chains monitor **1,200+ locations × 3 platforms × 400+ items**, with peak-hour refresh and Slack alerts — classic enterprise scraping SOW, not indie SaaS.

#### Existing tools

| Player | Model | Fit vs ForgeKit |
|--------|-------|-----------------|
| **Prestau Menu Audit** | Omnichannel menu accuracy (aggregators + own channels); Grafana; KFC UK quote on site | Structured menu ops — **strongest product peer** for brand ops |
| **Clymin / Actowiz / iWeb / FoodDataScrape** | Managed scraping SOWs; custom $; anti-bot ops | Compete on *data*, not evidence; high COGS |
| **FieldPie / GoAudits / FranchiseAudit / Jolt** | Field photo audits, checklists; ~$25–75/location/mo or flat ~$79/mo | In-store; complementary, not substitute |
| **Stillio / Captureze / Snapshot Archive / GoScreen** | Scheduled screenshots + certificates | Horizontal capture — our infra peers |
| **DoorDash / Uber merchant portals** | Source-of-truth for *their* channel if brand uses official APIs | Preferred legal path when available |

#### WTP (willingness to pay)

| Buyer | Pain $ | Likely SKU |
|-------|--------|------------|
| Franchisor brand ops (100–500 units) | Customer complaints, margin leakage, franchisee disputes | $299–$1,499/mo for N storefront monitors + evidence retention |
| Large QSR (500–2,000+ units) | Enterprise SOW $50K–$250K+/yr today to scrapers | Prefer Prestau-class or custom; ForgeKit = evidence backend, not replace |
| Ghost-kitchen operators (multi-virtual-brand) | Platform quality bars (Uber cut ~8K virtual brands in 2023); duplicate menu risk | $99–$499/mo for cross-storefront drift alerts |
| Single franchisee | Occasional “prove HQ wrong” | Low WTP; PAYG packs only |

**Anchor:** Franchise compliance platforms see mid-size systems allocate ~2–3% of tech budget to compliance; AI ops vendors quote **$25–75 per location / month**. A *visual evidence* add-on at **$5–15 / monitored storefront / month** (daily capture) is believable if pack quality is the differentiator.

#### Legality / ToS

| Surface | Risk | Notes |
|---------|------|-------|
| **Brand-owned `.com` / app webviews customer authorizes** | Low–medium | Cleanest path; customer controls robots.txt / auth |
| **Official aggregator APIs / middleware** | Low if contracted | DoorDash Developer Terms forbid crawling/scraping without consent |
| **DoorDash consumer/merchant web scraping** | **High** | Consumer ToS §(o)/(p) ban robots, spiders, systematic retrieval; DX deactivation lists scraping; Developer Terms § data mining |
| **Residential proxies + geo spoof to “look like diner”** | High brand + legal | Looks like ToS evasion; do not productize |

**ForgeKit rule for this vertical:** MVP = **customer-authorized URLs** (own `.com` + any storefront the customer can legally access without circumventing controls). Do **not** market “we scrape DoorDash for you.” If a design partner has DoorDash merchant API access, capture *their* published menu URLs only under their authorization letter.

#### TAM (honest)

| Layer | Estimate | Confidence |
|-------|----------|------------|
| US franchise establishments | ~831K (2024) → ~851K (2025 proj., IFA) | High |
| Foodservice / QSR share needing delivery menu ops | Tens of thousands of multi-unit operators | Medium |
| Ghost kitchen GMV / market reports | Often cited ~$80–113B (2026) — **wide, unreliable** | Low (directionally growing) |
| **Serviceable market for visual menu evidence SaaS** | ~2,000–8,000 US multi-unit food brands that would buy a monitor | Medium |
| **Obtainable (ForgeKit, 24 mo)** | 20–80 accounts × $200–800 ARPU → **$50K–$600K ARR** if DoorDash scrape avoided and GTM works | Medium–low |

Ghost-kitchen headline TAM is a vanity number. Real TAM is **brand ops seats that already budget for Prestau / scrapers / field audit** and will pay for *receipts* when franchisees dispute “we never showed that price.”

#### Brand risk

**High if DoorDash-scraping is the pitch.** “ForgeKit — the DoorDash scraper” destroys developer-tools positioning and invites platform C&D. **Moderate if framed as “menu evidence for your own channels.”** Still smells operational/franchise, not agent-native — acceptable as a secondary skin.

---

### 3.2 Job-post change receipts (salary / remote bait-switch)

#### Problem

Job posts are **mutable marketing**. Common failure modes:

1. **Salary bait-switch** — range posted, then narrowed or removed after applications pile up  
2. **Remote bait-switch** — “Remote (US)” → “Hybrid NYC” mid-funnel  
3. **Pay-transparency noncompliance** — missing/vague ranges in WA, CA, NY, CO, etc.; remote posts pulled into strictest state  
4. **Employer defense** — prove what *was* posted when candidate applied / when cure clock started  

Litigation heat is real: Washington EPOA private right of action; reports of **300+ filings** since mid-2024; settlements cited in industry coverage (e.g. Target ~$2.25M; IHOP franchise operator ~$6.3M — verify primary dockets before citing in marketing). ~**13–20 US jurisdictions** with pay-transparency rules by 2026 (sources vary on counting cities). Maine/Virginia 2026 effective dates extend the map.

Candidates and plaintiff’s counsel currently do **manual screenshots**. Employers and EPL insurers need **systematic archives of their own career pages**.

#### Existing tools

| Player | Model | Gap |
|--------|-------|-----|
| **Apify Job Posting Drift Intelligence** | Structured drift (salary, remote, seniority) | Data events, not attested visual packs |
| **Apify Hiring Change Monitor / Career Site Jobs API** | ATS board diffs (Greenhouse, Lever, Ashby, Workday-style) | Intelligence for sales/recruiting; weak custody story |
| **Indeed salary scrapers (Apify)** | Aggregate estimate monitoring | Not employer’s own post; ToS-sensitive |
| **JobPostGuard (browser extension)** | Live compliance audit on LinkedIn/Indeed/ATS | Point-in-time advisory; not scheduled receipts |
| **Page Vault / ProofSnap / Hunchly** | Legal capture | Expensive or manual; not job-schema native |
| **ATS vendors (Greenhouse etc.)** | Source system of record | Don’t prove what *candidates saw* on public web / aggregators |

**White space:** “Attested job-post receipt API” — schedule public URL → on salary/remote/location text change → Evidence Pack with structured diff fields in manifest.

#### WTP

| Buyer | Why they pay | Price band |
|-------|--------------|------------|
| **Employer HR / People Ops / Legal** (compliance) | Archive own postings; cure-notice defense; EPL insurer questions | $99–$499/mo for N monitored reqs |
| **Employment defense counsel / EPLI risk** | Matter-linked packs | $49–$199/mo or per-pack $2–$10 |
| **Plaintiff / worker advocacy / solo applicants** | Prove bait-switch | PAYG $5–$25/pack; low volume |
| **Staffing / RPO / recruiting agencies** | Prove what was advertised to candidates | $79–$299/mo |
| **Comp / talent intelligence teams** | Competitor post drift (secondary) | Overlaps Apify; don’t lead here |

**Strongest WTP:** Employers buying **defensive archives of their own public posts** (clean ToS, clear budget line under compliance). Secondary: tech-forward plaintiff firms needing cheaper than Page Vault for public URLs.

#### Legality / ToS

| Surface | Risk | Notes |
|---------|------|-------|
| **Customer’s own career page / Greenhouse public board** | Low | Best ICP; customer authorizes |
| **Competitor public career pages (no login)** | Medium | hiQ: CFAA often weak on public pages; **contract/ToS still bite** after C&D (hiQ paid $500K + injunction on contract) |
| **LinkedIn / Indeed logged-in or aggressive scrape** | **High** | Do not build; JobPostGuard-style extensions are user’s browser, not our server |
| **Storing applicant PII** | High if careless | Sentry stores **job post artifacts only**, never résumés |

**Product rule:** v1 monitors **customer-owned or explicitly allowlisted public job URLs**. Competitor monitoring = Phase 2 with rate limits, no login, respect robots, stop-on-C&D automation.

#### TAM (honest)

| Layer | Estimate | Confidence |
|-------|----------|------------|
| US employers subject to ≥1 pay-transparency regime that post remotely | Hundreds of thousands of orgs | Medium |
| Employers that will *buy software* for posting archives in 24 mo | 5,000–20,000 | Medium–low |
| Employment boutique firms needing cheap public-URL packs | 500–2,000 | Medium |
| **Obtainable ARR (24 mo)** | 40–150 accounts × $120–400 ARPU → **$60K–$700K** | Medium |

Not a billion-dollar category. It is a **sharp wedge** that (a) exercises AEP + scheduler, (b) rides a real litigation/compliance wave, (c) stays closer to ForgeKit’s “developer evidence API” brand than sportsbooks or DoorDash.

#### Brand risk

**Moderate — frame carefully.**

| Bad frame | Better frame |
|-----------|--------------|
| “Catch employers lying about salary” | “Job posting change receipts for compliance & disputes” |
| “Sue your boss starter kit” | “Archive what candidates saw — for HR, counsel, and auditors” |
| Reddit gotcha energy | Quiet B2B: EPL risk, cure clocks, pay-transparency ops |

If marketing leans plaintiff-gotcha, ForgeKit becomes unhireable by the same employers who buy screenshot APIs. **Lead with employer + counsel defense; allow plaintiff use without celebrating it.**

---

### 3.3 Sportsbook odds-frame snapshots (compliance / disputes)

#### Problem

Odds, bet slips, T&Cs, and account states change or disappear. Disputes (voided bets, limits, bonus terms) need **what the UI showed at time T**. ProofSnap already markets sportsbook dispute packs (IBAS / eCOGRA / AskGamblers narrative). Structured odds history is a **different market** owned by OpticOdds, SportsGameOdds, etc. (200+ books, historical APIs).

US context: **~$166B handle / ~$17B GGR (2025)**; 40 jurisdictions; FanDuel/DraftKings oligopoly. US disputes go to **state regulators**, not UK IBAS — so UK ADR copy does not transfer cleanly.

#### Existing tools

| Player | Model | Notes |
|--------|-------|-------|
| **OpticOdds / SportsGameOdds / SportsDataIO** | Structured historical odds | Compliance/analytics buyers; not visual CoC |
| **ProofSnap** | Forensic packs; sportsbook landing pages | Direct evidence competitor |
| **Snapshot Archive** | Compliance website archiving | Generic schedule + hash |
| **Operator internal systems** | Source of truth for regulators | Bettor captures are adversarial |

#### WTP

| Buyer | WTP | Reality |
|-------|-----|---------|
| Individual bettors | $5–$50 occasional | High support, chargebacks, low LTV |
| Sharp syndicates | Medium | Will use ProofSnap or DIY; trust issues |
| Sportsbook compliance | High ACV | Prefer internal archive + licensed vendors; long sales; **association risk** |
| State regulators | Procurement hell | Not an indie MVP |

#### Legality / ToS / compliance

- Scraping sportsbook UIs often violates ToS; geo/age walls; responsible-gambling overlays  
- Logged-in bet-slip capture = credential / session risk (AEP non-goal)  
- Marketing to “beat DraftKings” invites platform hostility and payment-processor scrutiny  
- Gambling content can violate ad network / partner brand guidelines

#### TAM (honest)

Visual dispute packs for bettors: **tiny** (ProofSnap niche). Operator compliance archives: **large but inaccessible** without gaming-industry credibility. Structured odds TAM is large but **wrong product** (we are not OpticOdds).

**Obtainable under ForgeKit brand:** likely **<$50K ARR** before brand damage exceeds value — or a distraction that never clears sales ethics review.

#### Brand risk

**Extreme for ForgeKit.** Developer tools + agent APIs + “sportsbook dispute screenshots” is a category error. Even if technically easy, it paints the company as gambling-adjacent and WeirdSideHustles-core. **Recommend kill / indefinite defer** under ForgeKit; if ever built, only as anonymous AEP usage (no vertical marketing).

---

## 4. Competitor matrix

### 4.1 Cross-vertical

| Capability | Prestau / scrapers | Apify job actors | OpticOdds | ProofSnap / Page Vault | Captureze / Stillio / GoScreen | **ForgeKit Sentries** |
|------------|--------------------|------------------|-----------|------------------------|--------------------------------|------------------------|
| Structured menu/odds/job data | ★★★★★ | ★★★★ | ★★★★★ | ★ | ★ | ★★ (light OCR/diff only) |
| Scheduled visual archive | ★★ | ★★ | — | ★★★ | ★★★★★ | ★★★★★ |
| RFC 3161 / signed pack | — | — | — | ★★★★ | ★★–★★★★ | ★★★★★ (AEP) |
| API-first / agent / x402 | ★★ | ★★★★ | ★★★★ | ★ | ★★★ | ★★★★★ |
| Vertical schema (salary/remote, menu SKU, odds frame) | Menu yes | Job yes | Odds yes | Ad hoc | Weak | **Yes — thin schemas** |
| Brand-safe for forgekit.dev | N/A | N/A | N/A | Legal-tech | Neutral | **Must stay careful** |
| Price for public URL pack | Enterprise | Usage | Enterprise | $–$$$ | $19–$199/mo | Credits + $49–$199 sentry SKUs |

### 4.2 Positioning one-liner per vertical

| Vertical | If they want data lake… | If they want proof of display… |
|----------|-------------------------|--------------------------------|
| Menus | Prestau / Actowiz | **MenuSentry on AEP** (authorized URLs) |
| Jobs | Apify drift actors | **JobReceiptSentry** |
| Odds | OpticOdds | ProofSnap / internal; **not ForgeKit vertical** |

---

## 5. Architecture — one scheduler, three skins

### 5.1 Shared primitives (build once)

```
Monitor
  id, owner_id, url, vertical, cadence, selectors?,
  diff_mode (visual | text | both), threshold,
  pack_on (always | on_change | on_schedule),
  retention_days, webhook_url, metadata_schema

Run
  monitor_id, started_at, status, screenshot_hash,
  text_extract?, diff_summary?, evidence_pack_id?

Evidence Pack (AEP)
  unchanged from monetization-attested-evidence-packs.md
```

**APIs (draft):**

```http
POST   /api/v1/monitors
GET    /api/v1/monitors/{id}
PATCH  /api/v1/monitors/{id}
DELETE /api/v1/monitors/{id}
GET    /api/v1/monitors/{id}/runs
POST   /api/v1/monitors/{id}/run-now
```

Vertical skins are **config + UI + manifest extensions**, not separate services:

| Skin | `vertical` | Extra manifest fields | Diff heuristics |
|------|------------|----------------------|-----------------|
| JobReceiptSentry | `job_post` | `salary_text`, `remote_text`, `location_text`, `req_id` | Prefer text/DOM extract of salary/remote blocks; visual fallback |
| MenuSentry | `menu` | `channel` (`owned_web` \| `authorized_other`), `store_id`, `sku_hints[]` | Visual + optional price regex; no DoorDash login |
| OddsFrameSentry | `odds_frame` | `event_label`, `market_label` | Full-frame visual only; **no vertical GTM** |

### 5.2 Scheduler

- Cron via existing ForgeKit job infra (Inngest / Vercel cron / queue — match repo patterns)
- Cadences: hourly / 6h / daily / weekly (job posts: **daily default**; menus: **daily**; odds: sub-hourly only if ever enabled — expensive)
- Change detect: perceptual hash + optional text extract; emit pack when `diff > threshold`
- Failure modes recorded in run + pack (anti-bot blank page ≠ “no change”)

### 5.3 What stays thin

**Do not build:** full menu taxonomy, ATS sync, odds normalizer, franchise field-audit app, mobile mystery shop, LinkedIn extension.

**Do build:** monitor CRUD, diff, AEP emission, vertical landing + 3–5 template monitors, Slack/webhook, dashboard list.

### 5.4 Dependency gate

| Gate | Requirement |
|------|-------------|
| AEP MVP | Packs ship with hash + TSA + verify ([AEP §8 days 0–30](./monetization-attested-evidence-packs.md)) |
| Schedule API | Monitors + on_change packs (AEP Phase 2 item) |
| Sentry MVP | Job vertical skin + billing SKU on top of the above |

**Do not start Sentry GTM before AEP dogfood works.** Sentries without attestation are just Visualping with extra steps.

---

## 6. Revenue model per vertical

Assumptions: AEP pack COGS ~$0.02–0.08; screenshot already metered; target **≥70% gross margin** on sentry subs after capture volume.

### 6.1 Shared SKUs

| Plan | Price | Includes | Overage |
|------|-------|----------|---------|
| Sentry Starter | **$49/mo** | 10 monitors, daily cadence, 90d retention, on_change packs | $0.08/pack |
| Sentry Pro | **$149/mo** | 50 monitors, 6h cadence, 365d, webhooks, text diff | $0.06/pack |
| Sentry Business | **$399/mo** | 200 monitors, hourly option, SSO later, priority | $0.05/pack |
| PAYG packs | credits | Ad hoc URL → pack | AEP credit table |

Aligns under Page Vault, beside Captureze/GoScreen, above Distill consumer.

### 6.2 Per-vertical ARR scenarios (Year 1, post-launch)

| Vertical | Conservative | Base | Optimistic | Notes |
|----------|--------------|------|------------|-------|
| **JobReceiptSentry** | $24K | $80K | $220K | 40 / 100 / 200 accounts; mix Starter/Pro |
| MenuSentry (authorized only) | $15K | $60K | $180K | Fewer logos, higher ACV; slower sales |
| OddsFrame (if marketed) | $5K | $20K | $40K | Not worth brand cost |

**Platform uplift:** Sentries should increase AEP pack volume and pull screenshot customers into recurring — count **net new ARR + AEP attach**, not sentry alone.

### 6.3 Unit economics sketch (Job Pro example)

- Customer: 40 job URLs, daily check, ~15% monthly change rate → ~180 change packs/mo + 40×30 = 1,200 check screenshots  
- Charge: $149 + overage if packs exceed included bundle (include **60 packs/mo** in Pro)  
- COGS: ~1,200 light screenshots + ~180 AEP ≈ $5–25 depending on stack  
- **Gross margin:** healthy if checks are cheap screenshots and packs are premium

---

## 7. Launch pick — ONE vertical first

### Decision: **JobReceiptSentry** (job-post change receipts)

| Criterion | Jobs | Menus | Odds |
|-----------|------|-------|------|
| Legal cleanliness (authorized URLs) | ★★★★★ | ★★ (DoorDash trap) | ★★ |
| WTP + urgency (2026) | ★★★★ (pay transparency / EPOA) | ★★★★ (ops) | ★★ |
| Fit to AEP story | ★★★★★ | ★★★★ | ★★★★ |
| Build thinness | ★★★★★ | ★★★ (geo/channel mess) | ★★★★ |
| ForgeKit brand safety | ★★★★ (if framed compliance) | ★★★ | ★ |
| Sales cycle | ★★★★ (HR/legal mid-market) | ★★ (franchise enterprise) | ★ |
| Crowded structured-data competitors | ★★★ (Apify exists; evidence gap) | ★★ (Prestau/scrapers) | ★ (OpticOdds) |

### Justification (short)

1. **Exercises the real platform bet** — schedule + change + AEP — without an anti-bot war.  
2. **External urgency is free marketing** — pay-transparency expansion and WA-style litigation create budget without ForgeKit inventing the fear.  
3. **ICP can be employer-side first** — same companies already buy SaaS; avoids “scraper startup” identity.  
4. **Menus are a good second skin** only after authorized-URL playbook is proven; DoorDash scrape is a kill criterion, not a feature.  
5. **Odds vertical fails the brand test** — kill as a named product.

### Explicitly defer / kill

| Item | Action |
|------|--------|
| DoorDash/Uber systematic scrape | **Kill** as product feature |
| OddsFrameSentry marketing | **Kill** under ForgeKit brand |
| MenuSentry | **Defer** to vertical #2 after Job acceptance |
| Plaintiff-gotcha consumer app | **Kill** |

---

## 8. 30 / 60 / 90 day plan

*Assumes AEP foundational pack API is in flight or done. If AEP is not started, days 0–30 are AEP-only; Sentry clock starts when packs verify.*

### Days 0–30 — Platform schedule + Job schema (dogfood)

**Build**

- [ ] `monitors` table + CRUD API  
- [ ] Daily runner: capture → perceptual hash → store run  
- [ ] `on_change` → create AEP with `pack_type: job_post`  
- [ ] Manifest fields: `salary_text`, `remote_text`, `location_text` (best-effort CSS/readability extract; fail soft)  
- [ ] Dashboard: create monitor from career URL template  
- [ ] Webhook on change with `pack_id` + `verify_url`  
- [ ] Copy review: ban “court-admissible,” “guaranteed win,” “bait-and-switch detector” in hero  

**Design partners (recruit 5)**

1. Mid-market SaaS HR lead (own Greenhouse board)  
2. Employment defense boutique paralegal  
3. Multi-state employer with remote hiring  
4. Recruiting agency running client career pages  
5. Existing ForgeKit customer in HR-tech or legal-tech  

**Acceptance (30)**

- 5 partners each maintain ≥3 monitors for 14 days  
- Change → pack P50 < 90s after detect  
- Zero DoorDash/LinkedIn login flows in product  

### Days 31–60 — GTM skin + paid SKU

**Build**

- [ ] Landing `/sentries/job-receipts` (compliance framing)  
- [ ] Stripe Sentry Starter/Pro  
- [ ] Diff email digest (daily) + Slack webhook recipe  
- [ ] “Cure clock” metadata: `first_seen_noncompliant_at` optional (no legal advice)  
- [ ] Public example pack (synthetic job HTML fixture — rights-cleared)  
- [ ] Docs + OpenAPI for monitors  

**GTM**

- [ ] 20 outbound emails to HR/legal ops (not Reddit hustle channels)  
- [ ] One honest post: “Archiving pay ranges on your own career site”  
- [ ] Do **not** post “how to catch your employer” threads under ForgeKit brand  

**Acceptance (60)**

- ≥3 paid Starter/Pro **or** ≥$500 cumulative sentry+AEP revenue  
- ≥1 design partner counsel confirms verify URL usable in matter folder  
- Support macros for “is this legal evidence?” locked to AEP safe language  

### Days 61–90 — Prove attach or kill; decide Menu #2

**Build / learn**

- [ ] Text-diff quality report (false positive rate on 50 real career pages)  
- [ ] Retention 365 default for Pro  
- [ ] Optional competitor-career monitoring behind feature flag + ToS acknowledgment  
- [ ] Decision memo: launch MenuSentry (owned-web only) vs park sentries  

**Acceptance (90) — see §10**

---

## 9. Risks (including brand)

### 9.1 Brand risk (primary honesty section)

| Risk | Severity | Mitigation |
|------|----------|------------|
| ForgeKit associated with WeirdSideHustles / “gotcha” surveillance | **High** | Employer-compliance framing; no hustle subreddit as primary channel; quiet visual design |
| Gambling adjacency via odds sentry | **Critical** | Kill OddsFrame product marketing |
| “DoorDash scraper” reputation | **Critical** | Never ship or advertise DD scrape; authorize-letter for third-party URLs |
| Legal-tech overclaim (court, affidavit) | **High** | Same AEP copy bans; counsel review landing |
| Plaintiff-tool identity blocks employer API buyers | **High** | Lead GTM with HR/legal defense; plaintiff use is silent capability |
| Franchise politics (Menu later) | Medium | Sell brand HQ, not “catch franchisees” publicly |

**Creative but honest brand strategy:** Position Sentries as *instrumentation for mutable public web claims* — the same category as uptime monitors, but for **statements that create legal/ops liability** (pay, price, terms). That is adult B2B. The Reddit inspiration is R&D folklore, not the homepage.

### 9.2 Legal / ToS

| Risk | Mitigation |
|------|------------|
| Target site ToS / C&D | Customer authorization; stop-on-block; no circumvention |
| hiQ-style contract exposure on competitor scrape | Phase 2 only; low rate; public pages; kill switch |
| Customer uses packs to harass / dox | Abuse policy; retain metadata for law enforcement requests |
| Pay-transparency “compliance guarantee” | Explicit non-goal; tool ≠ legal advice |

### 9.3 Product

| Risk | Mitigation |
|------|------------|
| SPA career pages / anti-bot blanks | Manifest failure codes; retry; quality SLO |
| Noisy visual diffs (cookie banners) | Exclude selectors; text-first for job vertical |
| AEP not ready | Hard gate; don’t sell sentry without packs |
| Apify “good enough” for buyers who only want JSON | Compete on custody + verify URL, not on ATS coverage |

### 9.4 Opportunity cost

Sentries are **#8**. They must not starve indexation, ship-verify, or AEP core. Staff as a **thin vertical on AEP schedule**, ~20–30% of one engineer after AEP MVP — or stop.

---

## 10. Acceptance criteria & kill switches

### 10.1 Ship / continue (end of 90 days)

All required:

1. **Revenue:** ≥$1K MRR from Sentry SKUs **or** ≥10 paying accounts using monitors+AEP  
2. **Quality:** ≥90% successful runs on partner allowlist; false-positive change rate ≤20% after tuning  
3. **Trust:** Legal-reviewed landing live; zero banned phrases in product analytics crawl  
4. **Platform:** Schedule API reused by ≥1 non-job experiment internally (proves thin-wrapper thesis)  
5. **NPS / qualitative:** ≥3 partners say they would forward a pack to counsel/HR without apology  

### 10.2 Pivot

| Trigger | Pivot |
|---------|-------|
| Employers won’t pay; plaintiffs will | Soft-pivot to PAYG-only + counsel SKU; drop “Sentry” sub brand noise |
| Diffs too noisy | Text-only job monitors; visual as attachment |
| AEP attach strong, sentry UI unused | Kill UI; sell `pack_type=job_post` + cron recipes only |

### 10.3 Kill (stop vertical investment)

Kill JobReceiptSentry investment if **any** of:

1. <$500 total revenue and <5 weekly active monitors at day 90  
2. Material C&D / platform ban from a launch-critical host we cannot avoid  
3. Brand incident (press / partner) framing ForgeKit as harassment or gambling tool  
4. AEP core abandoned (no attestation → no differentiation)  
5. Engineering time exceeds **6 engineer-weeks** without hitting §10.1 #1  

Kill MenuSentry before start if team cannot commit to **no DoorDash scrape**.

OddsFrameSentry: **pre-killed** as a marketed vertical.

---

## 11. Sequencing vs other monetization tracks

| Track | Priority vs Sentries |
|-------|----------------------|
| Indexation / pSEO compounding | **Above** — always |
| AEP core | **Prerequisite** |
| Agent ship verification / Eyes pack | Parallel OK; don’t block |
| Agency white-label monitor | Overlapping scheduler — **merge primitives**, don’t fork |
| Benchmark data (#3) | Parallel; different buyers |
| Runner-ups #4–#10 in playbook | Unrelated billing/badge/GEO |

**Recommended calendar:** AEP 0–60 → Job Sentry skin 30–90 overlapping → Menu decision at day 90 → Odds never.

---

## 12. Source index

| Topic | Source |
|-------|--------|
| AEP product plan | [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) |
| DoorDash scraping prohibition | [Consumer ToS](https://help.doordash.com/en-us/consumers/article/consumer-terms-and-conditions-us-english-section-1-11); [Developer Terms](https://developer.doordash.com/en-US/terms/v1/1/) |
| Prestau Menu Audit | https://www.prestau.com/menu-audit/ |
| Delivery menu scraping vendors | Clymin, Actowiz, iWeb, Thunderbit food scraping roundups (2026) |
| Ghost kitchen market caution | FoodShot AI 2026 guide (wide $80–113B cites) |
| IFA franchise unit counts | IFA 2025 Economic Outlook (~831K → ~851K) |
| Franchise compliance spend | MarketIntelo / FranchiseAudit / ops ROI writeups ($25–75/loc; ~$79 flat) |
| Pay transparency map | Clockspot; Beancount 2026 remote hiring guide; BB Brown EPL 2026 |
| WA EPOA litigation | Davis Wright Tremaine; industry settlement coverage (verify dockets before marketing cites) |
| Apify job drift / hiring monitors | Apify store actors (Job Posting Drift Intelligence; Hiring Change Monitor) |
| JobPostGuard | Firefox add-on listing |
| hiQ / scraping law | Ninth Circuit hiQ; Forage.ai scraping map; contract endgame injunction |
| US sports betting scale | AGA / RG.org aggregates (~$166B handle / ~$17B GGR 2025) |
| Sportsbook dispute evidence marketing | ProofSnap sportsbook pages |
| Historical odds APIs | OpticOdds; SportsGameOdds |
| Horizontal monitors | Stillio, Captureze, Snapshot Archive, GoScreen, Visualping |

---

## Checklist (backlog)

- [ ] AEP MVP verify path live  
- [ ] Shared `monitors` API + runner  
- [ ] JobReceiptSentry schema + landing (compliance frame)  
- [ ] 5 design partners  
- [ ] Starter/Pro Stripe SKUs  
- [ ] Day-90 go/pivot/kill memo  
- [ ] MenuSentry decision (owned-web only) — only if jobs pass  
- [ ] OddsFrame — no marketing workstream  

---

*Research date: 2026-09-04. Re-verify competitor pricing, settlement figures, and ToS before external launch copy.*
