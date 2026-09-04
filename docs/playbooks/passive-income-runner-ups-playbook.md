# Passive Income Runner-Ups Playbook

> Strategy reference for monetization ideas ranked **#4–#10** in the Sep 2026 passive-income research.  
> **Top 3 leads** (active backlog): [monetization-agent-ship-verification.md](../todo/monetization-agent-ship-verification.md) · [monetization-pseo-compounding.md](../todo/monetization-pseo-compounding.md) · [monetization-benchmark-data.md](../todo/monetization-benchmark-data.md)  
> **New revenue portfolio (Sep 2026 niche research):** [todo/README.md — New revenue portfolio](../todo/README.md#new-revenue-portfolio-sep-2026-research) (Evidence Packs, Agent Eyes, Agency Monitor + 7 more)

These plays are **worth doing in parallel** with the top 3, but are either optimizations on existing revenue, distribution-dependent, or require upfront investment before they become passive.

---

## Table of Contents

1. [#4 Recurring Billing Architecture](#4-recurring-billing-architecture)
2. [#5 Powered by ForgeKit Badge Loop](#5-powered-by-forgekit-badge-loop)
3. [#6 Enterprise Compliance Tier](#6-enterprise-compliance-tier)
4. [#7 RapidAPI + Apify Marketplace Listings](#7-rapidapi--apify-marketplace-listings)
5. [#8 Own Affiliate Program](#8-own-affiliate-program)
6. [#9 Digital Products (Starters, Skills, Plugins)](#9-digital-products-starters-skills-plugins)
7. [#10 GEO / AI Search Citation Moat](#10-geo--ai-search-citation-moat)

---

## 4. Recurring Billing Architecture

**Rank:** #4 · **Type:** Revenue optimization (not a new stream)  
**Passive quality:** ★★★★★ once customers are on commits

### The opportunity

ForgeKit is priced 3–6× below screenshot peers on unit economics but lacks **recurring structure**. Industry usage-based NRR: **108%** vs seat-only **98%**. Full hybrid architecture could lift paid revenue **35–70%** over 12 months.

### Recommended architecture

```
Free tier → Credit packs ($5/$10/$25) → Monthly commit ($19/$49/$149) → Annual prepay (20% bonus)
```

| Lever | Mechanism | Uplift |
|-------|-----------|--------|
| Auto-refill default-on | After first purchase; dynamic threshold = 14-day burn × 7 | +10–20% |
| Monthly commit + soft overage | Paid accounts bill overage; free hard-stops | +15–25% |
| Annual prepay | 20% bonus credits; one rollover cycle | +8–12% |
| Usage alert sequence | 50/75/90/100% triggers | +8–15% free→paid |

### Example commit tiers

| Plan | Monthly | Included credits | Overage | Extras |
|------|---------|------------------|---------|--------|
| Builder | $19 | 10K | $0.0022/credit | 80 req/min, no watermark |
| Growth | $49 | 35K | $0.0017/credit | 150 req/min, webhooks |
| Scale | $149 | 150K | $0.0012/credit | 400 req/min, SLA |

### Implementation notes

- Stripe subscriptions + existing `usage_events` metering
- Auto-refill already built — change default to **on** after first pack purchase
- Do not raise per-credit prices to match Urlbox; compete on bundle + agent-native stack

**Related:** [growth-loops-playbook.md](./growth-loops-playbook.md) §4 · [stripe-billing-production.md](../done/stripe-billing-production.md) · productized dual-packaging plan: [monetization-enterprise-media-kit-sla.md](../todo/monetization-enterprise-media-kit-sla.md)

---

## 5. Powered by ForgeKit Badge Loop

**Rank:** #5 · **Type:** Viral acquisition → passive conversion  
**Passive quality:** ★★★★★ (compounds indefinitely)

### The opportunity

Every free-tier output (OG, screenshot, PDF) carries a tasteful **"Made with ForgeKit"** badge linking to a use-case landing page. Free users become unpaid distribution channels.

### Proven results

| Company | Badge impact |
|---------|-------------|
| Tally | 15–40% of signups from badge loop |
| Webflow | 100K+ dofollow backlinks from unique domains |
| Calendly | ~70% of signups from shares |

### Revenue math (per 1K free users)

- 500K–2M badge impressions/mo
- 0.3% CTR → 300–1,200 visits/mo
- 2% signup → 6–24 signups/mo
- 3% free→paid at $29 → **$5–$21 MRR per 1K free users**, compounding

### Design rules

1. Badge visible but professional — quality stamp, not an ad
2. **Badge removal = primary paid incentive** (not blurred output)
3. UTM per output type: `utm_source=badge&utm_medium=output&utm_campaign={type}`
4. Dedicated landing page per use case
5. Consider `rel="nofollow"` if manual-action risk matters; acquisition value often exceeds PageRank

**Related:** [growth-loops-playbook.md](./growth-loops-playbook.md) §1A — spec already written

---

## 6. Enterprise Compliance Tier

**Rank:** #6 · **Type:** High ACV, delayed passive income  
**Passive quality:** ★★★★★ post-certification

### The opportunity

Document APIs with PII exposure command **3–35×** premium for compliance features. URLbox Enterprise from **$3K/mo**; PDFShift/Browserless market SOC 2 + HIPAA.

### Tier design

| Feature | Free/PAYG | Business ($99–499/mo) | Enterprise (custom) |
|---------|-----------|----------------------|---------------------|
| Audit logs | — | 90 days, metadata only | 1–7 years, exportable |
| ZDR / `no_store` | — | Optional flag | Default |
| DPA | ToS only | Self-serve DPA | Custom DPA + BAA |
| Data residency | US | US + EU endpoint | Dedicated region / VPC |
| SLA | Best effort | 99.5% | 99.9%+ with credits |

### Investment vs return

| Certification | Year 1 cost | Unlocks |
|---------------|-------------|---------|
| SOC 2 Type II | $50K–$150K | US enterprise procurement |
| HIPAA (BAA + ZDR) | $40K–$100K | Healthcare document workflows (10–35× per-unit) |
| ISO 27001 | $50K–$120K | EU enterprise (80% evidence reuse from SOC 2) |

**Payback:** 1–3 enterprise deals at $25K–$100K ACV.

### PQL triggers for sales-assist

- Compliance page visits (`/trust`, `/security`, DPA download)
- `.health` / `.law` email domains
- Multi-key accounts (3+ API keys)
- Feature clicks: SSO docs, audit log API, EU endpoint

**Defer:** HITRUST, FedRAMP until revenue justifies.

**Commercial door (EMK):** Sell published **99.9% SLA + invoice + DPA + Slack** Media Kit from ~$1,500/mo before SOC 2 — full plan in [monetization-enterprise-media-kit-sla.md](../todo/monetization-enterprise-media-kit-sla.md).

---

## 7. RapidAPI + Apify Marketplace Listings

**Rank:** #7 · **Type:** Marketplace passive income  
**Passive quality:** ★★★★ (crowded category)

### RapidAPI

| Dimension | Detail |
|-----------|--------|
| Fee | 25% marketplace take |
| Net to seller | ~73.5% after PayPal |
| Demand | 4M+ developers; screenshot category saturated |
| Differentiation | Bundle (screenshot + PDF + OG + QR + MCP); agent positioning |

**Realistic:** $200–$800/mo conservative → $2–5K/mo optimistic after 12 months.

### Apify Store

| Dimension | Detail |
|-----------|--------|
| Fee | 20% + compute costs |
| Creator share | 80% |
| Agentic lane | `allowsAgenticUsers=true`; x402 support |
| Fit | Wrap screenshot/PDF as Actors |

**Realistic:** Top devs ~$2K/mo; early agentic lane is less crowded.

### Listing copy pattern

> ForgeKit: developer utility APIs for screenshots, PDFs, OG images, and QR codes. One API key. MCP + x402 agent payments.

**When:** After indexation gate or in parallel with Wave 3 (months 2–3). OpenAPI already ready.

---

## 8. Own Affiliate Program

**Rank:** #8 · **Type:** Others sell for you  
**Passive quality:** ★★★★ (needs traffic scale)

### The opportunity

SaaS programs typically drive **10–20% of MRR** from affiliates. ForgeKit target: **20–25% × 12 months** via Rewardful or Tolt on Stripe.

### Benchmark rates (operator reference)

| Program | Commission |
|---------|------------|
| Make | 35% × 12mo |
| Bannerbear | 30% lifetime |
| n8n Cloud | 30% × 12mo |
| Supabase | 15% × 12mo |

### Publisher-side income (comparison pages)

When pSEO traffic exists, complementary-tool affiliates on comparison pages:

- Make 35%, Railway 15%, Supabase 15%, Bannerbear 30% lifetime
- **Rule:** ForgeKit always position #1 on own comparison pages
- FTC disclosure required; `rel="sponsored"` on outbound links

**Gate:** Do not add affiliate density until ≥50% indexation ([discoverability-backlog.md](../todo/discoverability-backlog.md) Phase 6).

### Agency partner (related)

15% MRR referral for agencies bundling ForgeKit — overlaps growth backlog.

---

## 9. Digital Products (Starters, Skills, Plugins)

**Rank:** #9 · **Type:** Supplemental; API remains primary engine  
**Passive quality:** ★★★

### The opportunity

Package existing assets into paid tiers that funnel to API subscriptions — not compete with ShipFast on full boilerplates.

### Product ideas (ranked)

| Product | Price | Assets | Realistic revenue |
|---------|-------|--------|-------------------|
| Framework integration pack | $29–49 | `templates/integrations/*` | $200–$800/mo |
| Agent-Ready SaaS Starter Kit | $79–149 | `starters/` + ShipPack + well-known files | $300–$1K/mo equiv |
| Paid Agensi skills | $9–19 each | `forgekit-agent-plugin/skills/` | $200–$1K/mo per skill |
| Cursor plugin | Free | `forgekit-agent-plugin/` | Distribution → API conversion |

### Funnel architecture

```
pSEO → Free starters/templates → Free Cursor plugin → Paid pack ($29–49) → API subscription
```

**Avoid:** Full SaaS boilerplate at $199+ (ShipFast owns distribution; AI codegen compressing).

**Platform fees:** Gumroad ~13%; Lemon Squeezy ~7%; migrate to Creem or Stripe at $5K+/mo.

---

## 10. GEO / AI Search Citation Moat

**Rank:** #10 · **Type:** Multiplier on Leads #1 and #2 (not standalone revenue)  
**Passive quality:** ★★★★ (compounding citations)

### The opportunity

AI search shifts discovery from rank→click to answer→shortlist→verify. Being the **cited default** drives downstream revenue without platform royalties (those do not exist).

### Conversion economics

| Signal | Data |
|--------|------|
| AI traffic share | ~0.5–1% of visits, growing ~1%/mo |
| AI-referred signup share | Up to 10–12% from <1% traffic (Ahrefs) |
| Conversion lift vs organic | **10–25×** |
| First-mover penalty for waiting 6mo | **3–4×** cost to displace incumbent citation |

### Engine-specific strategy

| Engine | Cites | ForgeKit action |
|--------|-------|-----------------|
| ChatGPT | Own vendor site (74.6%) | Product pages, pricing, OpenAPI, answer capsules |
| Perplexity / Claude | Third-party (79%) | G2 reviews, Reddit, StackShare, comparison listicles |

### First-mover windows (high urgency)

- "MCP screenshot API"
- "x402 screenshot tool"
- "agent-native screenshot API"

### Measurement stack (~$30–90/mo)

1. Otterly Lite — citation baseline
2. GA4 AI channel group
3. Signup survey with AI options
4. Stripe metadata for first-touch source
5. Weekly manual fan-out (5 queries × 3 engines)

### What NOT to bet on

- Perplexity/ChatGPT paying per citation
- `llms.txt` alone driving search citations (agent onboarding yes; search no)
- Paid ads before ≥50% indexation

**Related:** [discoverability.md](../todo/discoverability.md) Phase 0E · [ai-crawler-geo-checklist.md](../ops/ai-crawler-geo-checklist.md)

---

## Sequencing relative to top 3

| Wave | Runner-ups to activate |
|------|------------------------|
| **Wave 1 (now)** | #10 GEO measurement (Otterly baseline) |
| **Wave 2 (weeks 4–8)** | #5 badge loop metrics; #9 free skills on Agensi |
| **Wave 3 (months 2–3)** | #4 auto-refill default + commits; #7 RapidAPI + Apify |
| **Wave 4 (months 6–12)** | #6 compliance tier; #8 affiliate program at scale |

---

## Key sources

- Chargebee prepaid credits guide; Aleph/Benchmarkit 2026 NRR data
- Tally badge loop case study; Rewardful affiliate benchmarks
- Vanta/Drata SOC 2 ROI analyses; PDFShift/Browserless security docs
- RapidAPI payout docs; Apify Store creator economics
- VisibleIQ citation study; Otterly vs Profound comparison
- Agensi/MCPize monetization guides
