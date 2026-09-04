# Monetization — Enterprise Media Kit SLA + Never-Expire Credit Marketplace (Priority #9 / 10)

**Priority:** **#9 / 10** (new revenue portfolio, Sep 2026)  
**Status:** Research-complete product plan (2026-09-04) — backlog / not yet building  
**Working name:** ForgeKit **Enterprise Media Kit** (EMK) + **Credit Marketplace**  
**One-liner:** Published **99.9% uptime SLA** on Screenshot + PDF + OG + ship-verify from **~$1,500/mo** (undercut Urlbox Enterprise **$3,000/mo**), sold next to self-serve **never-expire** credit packs at **$19 / $49 / $149**.  
**Related:** [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md) **#4** (recurring billing) · **#6** (enterprise compliance) · [prepaid-billing-payg.md](../done/prepaid-billing-payg.md) · [monetization-agent-ship-verification.md](./monetization-agent-ship-verification.md) · [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md)

> **Positioning rule:** Enterprise sells **contractual reliability + procurement paperwork + support**, not a different renderer. Packs sell **prepaid optionality without expiry anxiety**. Do not publish a 99.9% SLA until status page, incident process, and credit remedies are live.

---

## Table of contents

1. [The bet](#1-the-bet)
2. [Competitor matrix + URLs](#2-competitor-matrix--urls)
3. [Dual packaging](#3-dual-packaging)
4. [What a published 99.9% SLA actually requires](#4-what-a-published-999-sla-actually-requires)
5. [Revenue model](#5-revenue-model)
6. [MVP scope](#6-mvp-scope)
7. [30 / 60 / 90 day plan](#7-30--60--90-day-plan)
8. [GTM](#8-gtm)
9. [Risks (especially SLA breaches)](#9-risks-especially-sla-breaches)
10. [Acceptance criteria & kill criteria](#10-acceptance-criteria--kill-criteria)
11. [Open decisions & dependencies](#11-open-decisions--dependencies)

---

## 1. The bet

ForgeKit already ships the **Media Kit** surface competitors sell as separate SKUs:

| Capability | ForgeKit today | Enterprise peer framing |
|------------|----------------|-------------------------|
| Screenshot | `/api/v1/screenshot` | Urlbox / ScreenshotOne / ApiFlash core |
| PDF | `/api/v1/pdf` | Urlbox / Browserless / ScreenshotOne |
| OG images | `/api/v1/og` | ShotWolf OG; Urlbox HTML→image |
| Ship verification | `ship-pack` / `ship-verify` / `ship-bundle` | **No screenshot peer bundles this** |
| Billing | Never-expire packs $5 / $10 / $25 + auto-refill | ShotWolf / Capturewell / ScreenshotAPI.to packs |
| Agent rails | MCP + x402 | Mostly absent at enterprise peers |

**The gap is packaging and procurement, not pixels:**

1. **Enterprise Media Kit SLA** — one MSA, one DPA, invoice billing, Slack support, published 99.9% uptime, soft commit from **~$1,500/mo** — priced at **~50% of Urlbox Enterprise ($3k)** and above ScreenshotOne Scale ($259) which does **not** publish Urlbox-class enterprise SLAs.
2. **Credit Marketplace** — larger never-expire packs at **$19 / $49 / $149** (alongside existing $5 / $10 / $25) so agencies, Zapier/Make/n8n builders, and bursty workloads buy prepaid without monthly reset anxiety.
3. **No-code distribution** — Zapier + Make + n8n modules so Media Kit endpoints show up where ScreenshotOne already owns mindshare.

**Why this is #9 (not a top-3 lead):** High ACV but sales-assist + ops burden; SLA liability is real; depends on #4 metering/commits and #6 compliance paperwork. Worth a dedicated plan because the **wedge is clear**, assets mostly exist, and Urlbox’s $3k Enterprise floor leaves a **$1.5–2.5k/mo** white space for teams that need SLA + DPA without dedicated clusters.

**What we are not betting on:** Matching Urlbox dedicated clusters / on-prem / 99.99% Enterprise SLA in year one. Matching Browserless SOC 2 Type II + HIPAA before revenue. Beating ApiFlash on raw $/screenshot at the bottom of the funnel.

---

## 2. Competitor matrix + URLs

Sources retrieved **2026-09-04**. Prices change; treat as published floors for GTM copy, not quotes.

### 2.1 Summary matrix

| Vendor | Model | Public floor | SLA (published) | Bundle width | Never-expire packs | No-code | White-label | ICP |
|--------|-------|--------------|-----------------|--------------|--------------------|---------|-------------|-----|
| **Urlbox** | Volume sub → Enterprise | Lo-Fi **$19** · Business **$498** · Ent **from $3,000** | Business **99.95%** · Ent **99.99%** | Shot + PDF + HTML + extract | No (monthly renders) | Zapier, webhooks | Ent / custom | Mission-critical SaaS |
| **Browserless** | Units → Enterprise | Free → Prototyping **$25** → Starter **$140** → Scale **$350** → Ent custom | Marketed **99.9%** (cloud); Ent custom | Browser automation + `/screenshot` `/pdf` | No | Weak (dev-first) | Self-host / private | Automation / scraping / docs |
| **ScreenshotOne** | Sub + overage | Basic **$17** · Growth **$79** · Scale **$259** | Priority infra; no Urlbox-class public % on Scale card | Shot + PDF + video + stealth | No | **Zapier, Make, n8n** | No | Indie → mid SaaS |
| **GoScreenAPI** | Sub + custom slider | Free · Starter **$19** · Pro **$39** · Business **$79** · Custom | Not Urlbox-class public | Shot + monitors + Witness + crawl | No | Cloudflare hooks | **Yes** (Business+/Custom domain) | Monitoring + brand |
| **ApiFlash** | Sub | Free 100 · Lite **$7** · Medium **$35** · Large **$180** · Ent custom | None public | Screenshot-focused | No | Weak | No | Cheap volume shots |
| **ShotWolf** | Credits only | **$5** / 1,667 cr → **$2,000** / 1M cr | Claims **99.99%** / 90d on homepage | Shot + mockup + OG + PDF | **Yes** | Weak | No | Indie builders |
| **Capturewell** | Free monthly + packs | Free 100/mo · packs **£5 / £20 / £60** | Best effort | Shot + PDF + schedules | **Yes** | Chrome ext | No | Occasional / no-sub |
| **ScreenshotAPI.to** | Sub + packs | Free 200 · **$19 / $49 / $149**/mo · packs **$9–$299** | Best effort | Shot + PDF | **Yes** (packs) | Weak | No | Hybrid PAYG |
| **ScreenshotAPIs.org** | Sub **or** packs | Free 100 · **$19 / $49 / $149 / $299**/mo · one-time packs | Status page | Shot + PDF + OG-ish | **Yes** | Weak | No | Dual-rail copycats |
| **ForgeKit (today)** | PAYG packs | Free 1k signup · **$5 / $10 / $25** | Best effort (ToS) | Shot + PDF + OG + ship-* + MCP/x402 | **Yes** | HTTP only | No | Devs + agents |
| **ForgeKit (this plan)** | Packs + EMK | Packs **+$19/$49/$149** · EMK **~$1,500+/mo** | **Published 99.9%** on EMK | Same Media Kit + ship-verify | **Yes** | Zapier/Make/n8n | Phase 2 | Agency + mid-enterprise |

### 2.2 Urlbox (primary price anchor)

- **Sites:** [urlbox.com](https://urlbox.com/) · [Pricing](https://urlbox.com/pricing) · [llms.txt](https://urlbox.com/llms.txt)
- **Published tiers (Screenshot API):**

  | Plan | Price | Notes |
  |------|-------|-------|
  | Lo-Fi | **$19/mo** | 2,000 renders |
  | Hi-Fi | **$49/mo** | 5,000 |
  | Ultra | **$99/mo** | 15,000 |
  | Business | **$498/mo** ($495 base + $3/1k) | **99.95%** uptime SLA |
  | Enterprise | **From $3,000/mo** | Unlimited renders*, dedicated clusters, **99.99%** SLA, Slack, custom contracts, invoice, compliance reporting |

- **Support ladder:** Business 1 business day first response; Enterprise **8 hours** via email/chat/**Slack**.
- **ForgeKit undercut:** EMK at **~$1,500/mo** with **99.9%** (not 99.99%), shared (not dedicated) capacity, Media Kit + ship-verify included. Message: *"Urlbox Enterprise reliability class without the $3k floor or cluster tax — if you need on-prem, stay on Urlbox."*

### 2.3 Browserless (automation / compliance peer)

- **Sites:** [browserless.io/pricing](https://www.browserless.io/pricing) · [PDF/Screenshot](https://www.browserless.io/pdf-screenshot-screencast) · [Self-hosted](https://www.browserless.io/platform/self-hosted) · [Contact](https://www.browserless.io/contact)
- **Public ladder:** Free → Prototyping **~$25** → Starter **~$140** → Scale **~$350** → **Enterprise custom** (private deploy, TAM, Slack, SSO, SLA).
- **Compliance marketing:** SOC 2 Type II, GDPR, HIPAA, DPA / Trust Center — this is the **#6** bar ForgeKit must approach for Fortune procurement, **not** for EMK MVP.
- **Gap:** Browser-as-a-service, not a Media Kit + ship-verify outcome product. Compete on **simpler REST + procurement**, not concurrency units.

### 2.4 ScreenshotOne Scale ($259) — mid-market gravity + distribution king

- **Sites:** [screenshotone.com/pricing](https://screenshotone.com/pricing/) · [n8n docs](https://screenshotone.com/docs/no-code/n8n/) · [Make docs](https://screenshotone.com/docs/no-code/make/)
- **Scale:** **$259/mo**, 50,000 screenshots, 150 req/min, **$0.004** overage, GPU, priority support.
- **Distribution moat:** Official **n8n** node; Zapier; Make community app — strongest no-code footprint in category.
- **ForgeKit response:** Do not fight Scale on $259 volume alone. Fight on (a) **never-expire packs**, (b) **ship-verify bundle**, (c) **EMK SLA** above Scale, (d) **parity modules** on Zapier/Make/n8n.

### 2.5 GoScreenAPI (white-label + platform)

- **Sites:** [goscreenapi.com/pricing](https://goscreenapi.com/pricing) · [White-label guide](https://goscreenapi.com/blog/harness-the-power-of-goscreenapis-white-label-features)
- **Tiers:** Free 250 · Starter **$19** · Pro **$39** · Business **$79** (50k shots, whitelabel branding) · Custom slider (whitelabel domain, weekly reports, priority).
- **Overage:** ~**$0.003**/screenshot on paid with overage.
- **Gap:** Strong monitoring/Witness platform; weaker agent/MCP story. White-label is a **Phase 2 EMK add-on** ($500–1k/mo), not MVP.

### 2.6 ApiFlash (cheap volume)

- **Sites:** [apiflash.com](https://apiflash.com/) · [Terms](https://apiflash.com/terms_of_service)
- **Tiers:** Free 100 · Lite **$7**/1k · Medium **$35**/10k · Large **$180**/100k · Custom Ent.
- **SLA:** None public — AWS Lambda reliability narrative only.
- **Gap:** Price floor for screenshot-only. ForgeKit wins on **bundle + SLA + agents**, not Lite $7.

### 2.7 Credit-pack competitors (marketplace peer set)

#### ShotWolf — [shotwolf.com](https://shotwolf.com/)

| Pack | Price | Credits | Effective |
|------|-------|---------|-----------|
| Starter | **$5** | 1,667 | ~$0.0030/cr |
| Weekend | **$25** | 10,500 (+5%) | ~$0.0024 |
| Production | **$100** | 44,000 (+10%) | ~$0.0023 |
| Agency | **$500** | 230,000 (+15%) | ~$0.0022 |
| Pack | **$2,000** | 1,000,000 (+25%) | ~$0.0020 |

- Loyalty tiers CUB→PACK auto discount up to **−60%** on burn.
- Markets **99.99%** uptime on homepage (verify before mirroring claim).
- Closest **indie credit-marketplace** positioning; ForgeKit differentiates with ship-verify + EMK + existing $0.002 PAYG efficiency at $10 pack.

#### Capturewell — [capturewell.app](https://capturewell.app/) · [Pricing](https://capturewell.app/pricing)

| Pack | Price (GBP) | Credits | ~USD @ 1.27 |
|------|-------------|---------|-------------|
| Free monthly | £0 | 100 (resets) | — |
| Starter | **£5** | 50 | ~$6.35 → **~$0.127**/cr |
| Growth | **£20** | 250 | ~$25.40 → **~$0.102**/cr |
| Scale | **£60** | 1,000 | ~$76.20 → **~$0.076**/cr |

- Explicit **never expire** purchased credits; DPA linked in footer.
- Expensive per credit vs ForgeKit — compete on **unit economics + Media Kit width**, copy their **no-subscription clarity**.

#### ScreenshotAPI.to — [screenshotapi.to/pricing](https://screenshotapi.to/pricing)

| Mode | Prices |
|------|--------|
| Subs | Free 200 · **$19** / 5k · **$49** / 25k · **$149** / 100k |
| Packs (never expire) | **$9**/1k · **$29**/5k · **$99**/25k · **$299**/100k |

- Hybrid model ForgeKit should study: **allowance first, packs after**.
- Pack unit economics worse than ForgeKit $10/6k ($0.00167) — leave room for our $19/$49/$149 to feel generous.

#### ScreenshotAPIs.org — [screenshotapis.org](https://screenshotapis.org/)

| Mode | Prices |
|------|--------|
| Subs | Free 100 · **$19** / 2k · **$49** / 6k · **$149** / 25k · **$299** / 75k |
| Packs | One-time, never expire (contact for volume) |

- **Copy collision risk:** their monthly ladder is literally **$19/$49/$149**. ForgeKit packs at those prices must be **visually distinct** (never-expire badge, credit counts, Media Kit endpoints listed) so comparison pages don’t look like clones.

### 2.8 Price-white-space map

```
$0 ──────── $259 ──────── $498 ──────── $1,500 ──────── $3,000+
 │            │             │              │               │
 ApiFlash     ScreenshotOne Urlbox         ★ ForgeKit EMK  Urlbox Ent
 Capturewell  Scale         Business       99.9% SLA       99.99% + clusters
 ShotWolf     GoScreen Biz  99.95%         Media Kit+ship
 packs        $79
```

---

## 3. Dual packaging

Two products, one credit ledger, one API. Customers self-select.

### 3.1 Track A — Credit Marketplace (self-serve, never expire)

**Keep existing packs** ([`src/lib/pricing.ts`](../../src/lib/pricing.ts)):

| Pack | Price | Credits | $/credit |
|------|-------|---------|----------|
| Small | $5 | 2,500 | $0.0020 |
| Medium | $10 | 6,000 | $0.00167 |
| Large | $25 | 20,000 | $0.00125 |

**Add marketplace packs (this plan):**

| Pack ID | Price | Credits (proposed) | $/credit | Who it’s for |
|---------|-------|--------------------|----------|--------------|
| `mp_starter` | **$19** | **12,000** | $0.00158 | Zapier/n8n side projects; ScreenshotAPIs Starter displacer |
| `mp_growth` | **$49** | **35,000** | $0.00140 | Agencies batching OG/PDF; aligns playbook Growth commit volume |
| `mp_scale` | **$149** | **120,000** | $0.00124 | Serious prepaid without SLA paperwork |

**Rules (non-negotiable):**

1. Purchased credits **never expire** while account is open (Capturewell/ShotWolf language).
2. Free signup credits remain **one-time** (already shipped) — do not reintroduce monthly free resets that confuse marketplace messaging.
3. Auto-refill can target `mp_*` packs (default stay Medium $10 until data says otherwise).
4. Optional later: monthly **commit** SKUs ($19/$49/$149) from playbook #4 — **separate** from never-expire packs to avoid ScreenshotAPIs.org twinning. Commits reset; packs don’t.

**Entitlements by pack purchase (paid account):**

| | Free | Any paid pack | Marketplace $149+ |
|--|------|---------------|-------------------|
| Watermark | Yes | No | No |
| Rate limit | 20/min | 80/min | 150/min |
| Webhooks | — | Yes | Yes |
| Priority queue | — | — | Soft (best effort) |
| SLA | — | — | — |

### 3.2 Track B — Enterprise Media Kit (commit + SLA)

**SKU name:** Enterprise Media Kit (EMK)

| Element | MVP recommendation |
|---------|-------------------|
| **Floor price** | **$1,500/mo** billed annually preferred ($16.5k/yr = 1 month free) or monthly |
| **Included credits** | **1,000,000 credits/mo** (~1M screenshots or mix; PDF at 2.5×) — sized to feel "unlimited for sane SaaS" without Urlbox unlimited |
| **Overage** | **$0.0010 / credit** soft overage (invoice) |
| **Endpoints in SLA** | Screenshot, PDF, OG, ship-pack, ship-verify, ship-bundle (sync) |
| **Uptime SLA** | **99.9%** monthly (≈43.2 min downtime allowance) |
| **Support** | Shared Slack Connect + email; **4 business hour** first response (beat Urlbox Business, shy of Ent 8h clock) |
| **Paper** | MSA + Order Form + **DPA** (standard) + security questionnaire pack |
| **Billing** | Net-30 invoice (Stripe Invoicing / manual) — card optional |
| **Status** | Public status page; subscriber webhook on incident |
| **Not in MVP** | Dedicated cluster, on-prem, 99.99%, HIPAA BAA, custom SSO (Okta = Phase 2), white-label domain |

**Tier ladder (expand after first 3 logos):**

| SKU | Mo | SLA | Notes |
|-----|----|-----|-------|
| EMK Standard | **$1,500** | 99.9% | Shared capacity, Media Kit |
| EMK Plus | **$2,500** | 99.9% + stricter latency SLO | Higher concurrency, EU pin |
| EMK Reserved | **$4,000+** | Custom | Near-Urlbox; only if demand |

**Why $1,500 not $999:** Below $1k looks "startup SLA theater" to procurement; $1.5k is half of Urlbox Ent and 3× Urlbox Business — coherent "serious but not cluster" story. Below ScreenshotOne Scale only on features, not on contract gravity.

### 3.3 How tracks interact

```
Free (1k credits, watermark)
    │
    ├─► Credit packs $5/$10/$25          (existing)
    ├─► Marketplace packs $19/$49/$149   (new)  ── never expire
    │         │
    │         └─► Auto-refill / usage alerts (#4)
    │
    └─► Enterprise Media Kit ~$1,500/mo  (new) ── SLA + invoice + DPA + Slack
              │
              └─► Optional: residual packs for burst beyond commit
```

PQLs that should trigger EMK sales-assist (from #6): `/enterprise` or `/trust` visits, DPA download, `.edu`/`.gov`/fintech domains, 3+ API keys, sustained >200k credits/mo burn, Slack/support asking "do you have an SLA?"

---

## 4. What a published 99.9% SLA actually requires

Publishing **99.9%** without ops is a liability product, not a feature.

### 4.1 Math

| SLA | Max downtime / 30-day month | Max / year |
|-----|----------------------------|------------|
| 99.5% | ~3.6 hours | ~1.8 days |
| **99.9%** | **~43.2 minutes** | **~8.8 hours** |
| 99.95% (Urlbox Biz) | ~21.6 minutes | ~4.4 hours |
| 99.99% (Urlbox Ent) | ~4.3 minutes | ~52.6 minutes |

**ForgeKit MVP = 99.9%.** Do not claim 99.95/99.99 until multi-region failover exists.

### 4.2 Definitions (put in MSA exhibit)

| Term | Definition |
|------|------------|
| **Covered Services** | HTTPS success for Media Kit routes listed in Order Form (2xx/4xx client errors count as up; **5xx and timeouts >30s** count as down) |
| **Excluded** | Customer network; target-site failures; planned maintenance with ≥72h notice; force majeure; abuse throttling; beta endpoints |
| **Measurement** | Synthetic monitors from ≥2 regions hitting `/health` + authenticated canary screenshot every 60s |
| **Reporting** | Monthly uptime % on status page + email to EMK admin |
| **Remedy** | Service credits only (no cash): **10%** monthly fee if 99.0–99.9%; **25%** if 95.0–99.0%; **50%** if <95%; cap **50%** of that month’s fees; claim within 30 days |
| **Sole remedy** | Credits = exclusive remedy for SLA breach (counsel to confirm) |

### 4.3 Operational checklist (must ship before marketing SLA)

| Layer | Requirement | Candidate tools |
|-------|-------------|-----------------|
| **Status page** | Public, history, subscribe, incident posts | Better Stack, Checkly status, Instatus |
| **Synthetics** | Multi-region canaries on Media Kit | Checkly / Better Stack / Cron + Vercel |
| **On-call** | Human reachable for EMK; runbook | PagerDuty/Opsgenie or founder phone + Slack |
| **Incident process** | SEV1/2 definitions, customer update ≤30 min | Notion/Linear template |
| **Capacity** | Browser pool headroom ≥2× P95 EMK concurrency | Existing render infra + alerts |
| **Deploy safety** | Staged deploys; feature flags for render path | Vercel + flags |
| **Dependency map** | Chromium, storage, Supabase, Stripe — known SPOFs | Architecture doc |
| **Maintenance windows** | Calendar + status "maintenance" (excluded) | Status page |
| **Credit automation** | Track downtime minutes → suggest invoice credit | Spreadsheet MVP OK |
| **Legal** | MSA exhibit + ToS carve-out ("no SLA unless Order Form") | Already hinted in [`src/app/terms/page.tsx`](../../src/app/terms/page.tsx) |

### 4.4 Latency SLO (optional exhibit, not uptime)

Do **not** bind p95 latency in MVP SLA. Publish **targets** only:

| Operation | Target p95 (warm) |
|-----------|-------------------|
| Viewport screenshot | < 4s |
| Full-page screenshot | < 12s |
| PDF | < 15s |
| OG | < 3s |
| ship-verify | < 8s |

Breach of latency ≠ SLA credit unless sold as EMK Plus.

### 4.5 Cost of owning 99.9%

| Item | Monthly burn (est.) |
|------|---------------------|
| Status + synthetics | $20–80 |
| Extra render capacity buffer | $50–300 (usage-dependent) |
| On-call opportunity cost | 2–8 hrs/mo founder time |
| Legal template once | $1–3k one-time (or bootstrap MSA) |
| **Per EMK logo support** | 1–3 hrs/mo |

**Rule:** Do not sell more EMK seats than on-call can cover (start **cap at 5 EMK accounts** until process is boring).

---

## 5. Revenue model

### 5.1 Unit economics (illustrative)

Assume COGS ~$0.0003–0.0008 per screenshot-credit at current stack (verify with real infra bills before EMK scale).

| SKU | Price | Credits | Gross margin @ $0.0005 COGS | Passive quality |
|-----|-------|---------|-----------------------------|---------------|
| Pack $19 / 12k | $19 | 12k | ~68% | ★★★★★ |
| Pack $49 / 35k | $49 | 35k | ~64% | ★★★★★ |
| Pack $149 / 120k | $149 | 120k | ~60% | ★★★★★ |
| EMK $1,500 / 1M | $1,500 | 1M | ~67% before support; support-heavy | ★★★★ post-sale |

**Honest EMK margin:** After Slack + incident tax, treat effective margin **40–55%** until process is automated.

### 5.2 Year-1 scenarios

| Scenario | Marketplace packs | EMK logos | Y1 ARR-ish |
|----------|-------------------|-----------|------------|
| **Conservative** | +$800–2k/mo incremental | 1 × $1.5k | ~$18–40k |
| **Base** | +$2–5k/mo | 3 × $1.5k | ~$70–100k |
| **Optimistic** | +$8k/mo | 6 × $1.5–2.5k | ~$150–250k |

Passive quality: packs ★★★★★; EMK ★★★ until playbooks + status + invoice are productized, then ★★★★.

### 5.3 Interaction with #4 / #6

| Playbook item | Role here |
|---------------|-----------|
| **#4 Recurring billing** | Marketplace packs deepen prepaid; optional monthly commits later; auto-refill default-on after first pack |
| **#6 Enterprise compliance** | EMK is the **commercial door**; SOC 2 / HIPAA remain gated investments after ≥3 paying EMK logos or $50k ARR |
| **Lead #1 ship-verify** | Differentiator inside EMK bundle vs Urlbox/ScreenshotOne |
| **AEP (attested packs)** | Upsell later into EMK Plus — do not block EMK MVP |

### 5.4 Zapier / Make / n8n as revenue, not vanity

ScreenshotOne’s growth proves no-code is a **top-of-funnel** for screenshot APIs. Expect:

- Lower ACV users from Zapier (pack buyers)
- Occasional agency EMK from Make/n8n power users
- Listing SEO ("ForgeKit Zapier") feeding pSEO

Budget: **1–2 eng weeks** for HTTP-module templates + 1 native n8n community node; Zapier/Make can start as **verified templates** using Webhooks + ForgeKit API key before official apps.

---

## 6. MVP scope

### 6.1 In scope (ship to sell)

**Product / billing**

- [ ] Stripe Prices for packs `$19` / `$49` / `$149` with credit grants + ledger (`credit_purchases`)
- [ ] Pricing page + dashboard: dual section — **Never-expire packs** vs **Enterprise Media Kit** (contact / request access)
- [ ] Entitlement bump for `mp_scale` rate limits
- [ ] Order Form PDF + standard **DPA** download (`/legal/dpa` or DocuSign)
- [ ] Stripe Invoicing or manual Net-30 path for EMK
- [ ] Slack Connect invite runbook for EMK admins
- [ ] Public **status page** + synthetic canaries on Media Kit
- [ ] MSA exhibit: 99.9% definition + credit schedule
- [ ] Update ToS: SLA only via executed Order Form
- [ ] `/enterprise` landing: Media Kit + ship-verify + price anchor vs Urlbox $3k
- [ ] Comparison content: Urlbox Enterprise alternative, ScreenshotOne Scale vs ForgeKit EMK

**Distribution**

- [ ] Docs: Zapier (Webhooks), Make (HTTP), n8n (HTTP + optional community node)
- [ ] 3 template workflows: (1) Sheet → screenshot → Drive, (2) new URL → OG → Slack, (3) deploy hook → ship-verify

**Ops**

- [ ] Incident runbook + status posting checklist
- [ ] Cap: max **5** EMK customers until on-call is proven
- [ ] Monthly uptime report email template

### 6.2 Explicit non-goals (MVP)

- Dedicated rendering clusters / on-prem
- Published 99.95% or 99.99%
- SOC 2 Type II / HIPAA BAA (track under #6; sell "roadmap + questionnaire" only)
- Full white-label custom domain (GoScreen parity)
- Official paid Zapier app partnership (templates first)
- Replacing $5/$10/$25 packs
- Affidavit / attested evidence (separate AEP plan)
- Matching ScreenshotOne video / scrolling screenshots

### 6.3 MVP acceptance (definition of done)

1. Customer can buy `$19/$49/$149` packs; credits never expire; dashboard shows balance.
2. Prospect can download DPA + request EMK; founder can invoice $1,500 and grant EMK entitlements manually if needed.
3. Status page public ≥30 days with canary history before **marketing** "99.9% SLA".
4. First EMK Order Form executed with SLA exhibit attached.
5. At least one Zapier **and** one n8n template live in docs.
6. Zero ToS contradiction (no blanket uptime guarantee outside Order Form).

---

## 7. 30 / 60 / 90 day plan

### Days 0–30 — Marketplace packs + SLA foundations

**Build**

- [ ] Stripe catalog: `STRIPE_PRICE_PACK_MP_19|49|149`
- [ ] Grant amounts + pricing UI + OpenAPI credit docs
- [ ] Status page + canaries (screenshot + PDF + OG + ship-verify health)
- [ ] Draft MSA + DPA + Order Form (counsel or strong bootstrap templates)
- [ ] `/enterprise` page (no fake "guaranteed 99.9%" until day 30+ status history)
- [ ] Zapier + Make HTTP docs; n8n workflow JSON in repo

**Exit gate**

- Packs live in prod; 1 internal dogfood purchase each SKU
- Status page live; ToS updated
- Legal drafts reviewable

### Days 31–60 — First EMK sale motion + no-code

**Build**

- [ ] Slack Connect + invoice runbook
- [ ] EMK entitlement flag (`account_type` / `sla_tier`) + higher rate limits
- [ ] Downtime → service credit calculator (spreadsheet → simple admin tool)
- [ ] n8n community node **or** polished sub-workflow
- [ ] Outbound: 20 Urlbox Business/Ent-adjacent prospects; 10 ScreenshotOne Scale power users
- [ ] pSEO: `/alternatives/urlbox`, enterprise comparison updates

**Exit gate**

- ≥1 paid EMK (even discounted design partner at $1,000–1,500)
- ≥10 marketplace pack purchases cumulative **or** clear funnel diagnosis
- Public postmortem template used once (can be drill)

### Days 61–90 — Harden or kill

**Build**

- [ ] Publish **99.9%** on `/enterprise` only if uptime ≥99.9% for prior 60 days
- [ ] Optional EMK Plus pricing card
- [ ] Auto-refill presets for mp packs; usage-alert copy mentioning packs
- [ ] Security questionnaire PDF (lightweight #6 bridge)
- [ ] Decide: official Zapier app vs stay on templates

**Exit gate**

- Scorecard in §10; kill or continue

---

## 8. GTM

### 8.1 Narrative

> **ForgeKit Enterprise Media Kit** — Screenshot, PDF, OG, and ship-verify under one API key, with a **published 99.9% SLA** from **$1,500/mo** — half of Urlbox Enterprise. Prefer prepaid? **Never-expire credit packs** from $5 to $149. Plug into **Zapier, Make, and n8n** in minutes.

### 8.2 Channels (priority order)

| # | Channel | Play | KPI |
|---|---------|------|-----|
| 1 | **Existing paid pack users** | In-app: "Need an SLA / invoice / DPA?" → EMK waitlist | Waitlist CVR |
| 2 | **Urlbox price refugees** | Comparison SEO + outbound to Business tier | EMK demos |
| 3 | **Zapier / Make / n8n galleries** | Templates + "ForgeKit" search | Pack purchases attributed `utm_source=zapier` |
| 4 | **ScreenshotOne Scale cross-grade** | "Scale features + never-expire + ship-verify + real SLA" | Trials |
| 5 | **Agency / automation freelancers** | $49/$149 packs as default recommendation | Pack AOV |
| 6 | **MCP / x402 agents** | Agents discover Media Kit; humans upgrade to EMK for prod | Dual-rail |
| 7 | **G2 / directories** | After ≥5 reviews; enterprise filters | Assisted deals |
| 8 | **Partner embeds** | GoScreen-style WL later; now just referral | — |

### 8.3 First 10 design-partner / ICP personas

| # | Persona | Why they buy EMK or packs |
|---|---------|---------------------------|
| 1 | SaaS PM owning link-preview infra | Tired of Urlbox Business $498 without Ent SLA |
| 2 | Agency ops lead (10–40 clients) | Burst PDF/OG; hates monthly reset — **$149 pack** |
| 3 | RevOps on Make.com | Screenshot in scenarios; wants vendor with DPA |
| 4 | Indie hacker on n8n | **$19 pack** + template |
| 5 | Compliance-light fintech | Needs DPA + status page, not SOC 2 yet |
| 6 | Docs/platform team | PDF generation under SLA |
| 7 | SEO/tooling company | OG at volume + ship-verify for launches |
| 8 | YC/B2B startup replacing Browserless for simple `/screenshot` | Simpler REST + invoice |
| 9 | White-label monitoring startup | Future WL; today reseller of packs |
| 10 | Enterprise procurement sandbox | Security questionnaire + EMK pilot |

### 8.4 Competitive talk tracks

| Objection | Response |
|-----------|----------|
| "Urlbox is 99.99%" | "True for Enterprise at $3k+ with clusters. We publish 99.9% at $1.5k on shared Media Kit — different tier." |
| "ScreenshotOne is $259" | "Scale is excellent for volume. EMK is for procurement + SLA + ship-verify. Packs never expire either way." |
| "ShotWolf credits are cheaper at $5" | "Our $5/$10 packs already undercut; $19/$49/$149 are bulk. Plus PDF/OG/ship-verify/MCP." |
| "Do you have SOC 2?" | "DPA + status + questionnaire now; SOC 2 on roadmap gated by EMK demand (#6)." |

---

## 9. Risks (especially SLA breaches)

### 9.1 SLA / operational

| Risk | Severity | Mitigation |
|------|----------|------------|
| Marketing 99.9% before measurement exists | Critical | Gate copy on 60 days status history |
| Single-region Vercel/browser outage burns monthly error budget in one incident | High | Maintenance exclusions; multi-region synthetics; rapid status comms; credit cap 50% |
| Cascading Chromium OOMs | High | Concurrency caps per key; circuit breakers; queue |
| Too many EMK logos, no on-call | High | Hard cap 5 until hire/process |
| Customer defines "down" as slow renders | Med | Uptime ≠ latency in exhibit |
| Credit remedy disputes | Med | Clear claim window; sole remedy clause |
| Status page lies (green while API red) | Critical | Canaries hit real Media Kit routes with auth |

### 9.2 Commercial / product

| Risk | Mitigation |
|------|------------|
| $19/$49/$149 confused with ScreenshotAPIs.org subs | Badge **"credits never expire"**; show credit counts not "mo" |
| Pack cannibalization of future commits | Commits add rate limits/webhooks/SLA-lite; packs stay pure prepaid |
| EMK customers expect Urlbox dedicated clusters | Explicit non-goals in Order Form |
| Race to bottom vs ApiFlash | Never lead on Lite $7; lead on Media Kit |
| Zapier maintenance burden | Templates first; native app only after attribution proves ROI |
| Legal overpromise on DPA/privacy | Standard DPA; no HIPAA until BAA process |

### 9.3 Breach playbook (SEV1)

1. Detect via canary / customer Slack  
2. Post status **Investigating** ≤15 min  
3. Mitigate (rollback, shed load, disable non-SLA routes)  
4. Update ≤30 min with ETA  
5. Resolve + root cause within 5 business days  
6. Calculate downtime minutes → offer credit proactively for EMK  
7. Add to monthly error budget report  

**Kill-switch:** If two SEV1s in 60 days exceed error budget, **pause new EMK sales** until capacity/fix fixed.

---

## 10. Acceptance criteria & kill criteria

### 10.1 Acceptance (continue investing)

| Gate | Metric | Pass |
|------|--------|------|
| **Packs** | Marketplace SKU revenue | ≥ **$1,500/mo** by day 90 **or** ≥40 distinct pack buyers |
| **EMK** | Paying logos | ≥ **2** at ≥$1,000/mo effective by day 90 |
| **Reliability** | Measured uptime | ≥ **99.9%** over days 30–90 before public SLA badge |
| **Distribution** | No-code attribution | ≥ **15%** of new pack buyers from Zapier/Make/n8n UTMs **or** ≥500 template doc visits |
| **Support load** | EMK hours | < **4 hrs/logo/mo** average |
| **Legal** | Paper | DPA + MSA used in ≥1 closed deal without blocker |

### 10.2 Kill / pivot criteria

| Signal | Action |
|--------|--------|
| 0 EMK pipeline after 40 qualified outreaches | Kill EMK motion; keep packs only |
| Uptime <99.5% for any calendar month after publishing SLA | Unpublish SLA; pause sales; postmortem |
| Marketplace packs < $300/mo and no learning by day 90 | Drop $19/$49/$149; keep $5/$10/$25 |
| Support >8 hrs/logo/mo | Raise price to $2,500+ or refuse logos |
| Prospects only ask for SOC 2 / HIPAA | Park EMK; execute #6 certification plan instead |
| Zapier brings only abuse/free-tier | Drop native app plans; docs-only |

### 10.3 Pivot options (if kill)

1. **Packs-only marketplace** — ShotWolf lane, no SLA.  
2. **SLA-lite Business $499** — Urlbox Business undercut without Ent paperwork.  
3. **Compliance-first (#6)** — sell SOC 2 journey, not Media Kit SLA.  
4. **No-code-only distribution** — white-label modules without enterprise.

---

## 11. Open decisions & dependencies

| Decision | Options | Recommendation |
|----------|---------|----------------|
| Exact credits for $19/$49/$149 | 10k/30k/100k vs 12k/35k/120k | **12k/35k/120k** (clearer vs ScreenshotAPI.to) |
| Annual EMK discount | 1 mo free vs 15% | **1 mo free** on annual |
| Who signs MSA | Founder vs counsel | Bootstrap now; counsel before 3rd logo |
| Status vendor | Better Stack vs Checkly | Pick one in week 1 |
| Commit SKUs (#4) same prices | Yes / no | **No in MVP** — packs only at $19/$49/$149 |
| ship-bundle-premium in SLA | Include / exclude | **Exclude** async premium until stable |
| EU data residency | Pin vs defer | Defer to EMK Plus |

**Dependencies**

- Stable Media Kit + ship-verify in **production** ([monetization-agent-ship-verification.md](./monetization-agent-ship-verification.md) deploy gates)
- Prepaid ledger already shipped ([prepaid-billing-payg.md](../done/prepaid-billing-payg.md))
- Indexation gates do **not** block EMK outbound; they do gate heavy paid ads ([indexation-gates](../ops/indexation-gates.md))

---

## Backlog checklist (condensed)

### P0 — Before any "99.9%" marketing

- [ ] Status page + Media Kit canaries
- [ ] ToS/MSA/DPA/Order Form SLA exhibit
- [ ] Incident runbook + EMK cap (5)

### P1 — Revenue surface

- [ ] Stripe $19/$49/$149 packs + UI
- [ ] `/enterprise` + invoice path + Slack runbook
- [ ] Zapier/Make/n8n docs + 3 templates

### P2 — After first EMK logo

- [ ] Entitlement automation + credit remedy tool
- [ ] Security questionnaire pack
- [ ] n8n community node / Zapier app ROI check
- [ ] EMK Plus / EU pin evaluation

### P3 — Align with #6

- [ ] SOC 2 decision after ≥3 EMK or $50k ARR
- [ ] White-label domain (GoScreen-competitive)
- [ ] Optional monthly commits (#4) without killing pack clarity

---

## Key sources (2026-09-04)

- Urlbox pricing & SLA table: https://urlbox.com/pricing  
- Browserless pricing / enterprise: https://www.browserless.io/pricing  
- ScreenshotOne Scale $259 + no-code: https://screenshotone.com/pricing/ · https://screenshotone.com/docs/no-code/n8n/  
- GoScreenAPI pricing / whitelabel: https://goscreenapi.com/pricing  
- ApiFlash: https://apiflash.com/  
- ShotWolf packs: https://shotwolf.com/  
- Capturewell packs: https://capturewell.app/pricing  
- ScreenshotAPI.to hybrid: https://screenshotapi.to/pricing  
- ScreenshotAPIs.org dual-rail: https://screenshotapis.org/  
- Internal: [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md) §4–§6 · [prepaid-billing-payg.md](../done/prepaid-billing-payg.md)
