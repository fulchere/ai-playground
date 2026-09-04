# Monetization — Live Product Embed + Social Card Pack (Priority #6 / 10)

**Priority:** **#6 / 10** (new revenue portfolio, Sep 2026)  
**Status:** Research-complete product plan — build gated on MVP acceptance criteria  
**Product working name:** ForgeKit Live Embed + Social Card Pack  
**One-liner:** Auto-refreshing site screenshot embeds for portfolios/directories, plus OG/Twitter card generation workflows — sold as a $12–$49/mo SaaS pack on top of existing `/api/v1/screenshot` and `/api/v1/og`.  
**Related:** [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md) · [growth-loops-playbook.md](../playbooks/growth-loops-playbook.md) · [asset-pipeline-playbook.md](../playbooks/asset-pipeline-playbook.md) · shipped widgets ([growth-and-conversion.md](../done/growth-and-conversion.md))

> **Positioning rule:** Sell **hosted freshness + pack UX** (stable CDN URLs, scheduled refresh, browser chrome frames, OG templates, one-line embed), not raw screenshot credits. Do not race Microlink/SnapRender on per-shot price or Vercel `@vercel/og` on “free JSX cards.” Win where indie makers want *drop-in embeds + share cards that stay current* without owning Chromium or Edge OG infra.

---

## Table of contents

1. [The bet](#1-the-bet)
2. [Why this wins](#2-why-this-wins)
3. [Competitors + URLs](#3-competitors--urls)
4. [Existing ForgeKit assets](#4-existing-forgekit-assets)
5. [Product architecture](#5-product-architecture)
6. [Revenue model ($12–$49/mo)](#6-revenue-model-12–49mo)
7. [MVP scope vs non-goals](#7-mvp-scope-vs-non-goals)
8. [30 / 60 / 90 day plan](#8-30--60--90-day-plan)
9. [GTM — indie makers](#9-gtm--indie-makers)
10. [Risks (esp. Vercel OG)](#10-risks-esp-vercel-og)
11. [Acceptance criteria & kill switches](#11-acceptance-criteria--kill-switches)
12. [Key sources](#12-key-sources)

---

## 1. The bet

Indie makers, agency portfolios, and curated directories ship **stale PNGs** of their own (or clients’) sites. Social share cards are either missing, hand-exported from Figma, or DIY’d with free `@vercel/og` — until the founder ships on a non-Vercel stack, needs a *real product screenshot* in the card, or wants the same asset to refresh weekly without a deploy.

**ForgeKit already generates:**

- Live Chromium screenshots (`POST /api/v1/screenshot`)
- Template OG PNGs (`GET|POST /api/v1/og` via `@vercel/og` / `ImageResponse`)
- Embed scaffolding (`public/widget.js`, `/embed/link-preview`, `pk_live_` publishable keys)
- Free-tier badge loop on OG/screenshot outputs

**The pack productizes the gap between “API that can take a screenshot” and “product that keeps my portfolio / directory / share cards looking alive”:**

| Surface | Job to be done |
|---------|----------------|
| **Live Product Embed** | Drop a `<script>` or `<img>` that always shows a fresh (or stale-while-revalidate) capture of `https://mysite.com`, framed like a browser, cached on CDN |
| **Social Card Pack** | Stable `og:image` / `twitter:image` URLs driven by templates *or* screenshot-of-URL, with preview tooling and refresh policies |

**Avoid:** Competing as “another Bannerbear clone with a visual editor” or “cheapest screenshot API.” Those markets are owned.

**Build:** A **subscription SKU** that meters *embeds + card URLs + refresh jobs*, not only one-shot API credits — with viral “Powered by ForgeKit” on free embeds (badge loop already shipped).

---

## 2. Why this wins

| Factor | Signal |
|--------|--------|
| **Asset leverage** | Screenshot + OG APIs already exist; embed widget + publishable keys already ship. Pack is packaging + CDN + cron, not a greenfield renderer |
| **Proven demand (category)** | Bannerbear ~$1M ARR class (solo API, image automation); Microlink Pro floor **$49/mo**; HCTI from **$14/mo**; Placid from **$19/mo** — buyers already pay for automated visuals |
| **Underserved wedge** | Few vendors sell *both* auto-refresh portfolio embeds *and* OG workflows as one indie-priced SKU. Microlink is closest on embeds; Bannerbear/Placid on templates; Vercel OG is free but DIY + platform-locked |
| **Viral distribution** | Every free embed is a permanent backlink + badge impression on portfolios/directories (growth-loops §1A/1B) |
| **Price sweet spot** | $12–$49/mo sits under Microlink Pro ($49) and Bannerbear Automate ($49), above SnapRender Starter ($9) — positioned as *product pack*, not raw shots |
| **Passive quality** | ★★★★ once CDN + refresh cron are stable — support is quota/TTL/FAQ, not custom design ops |
| **Cross-sell** | Natural upsell into existing ForgeKit credits, Agent Eyes, Ship Verify (“generate OG + verify agent-ready”) |

### Honest non-moats

- Template social cards for Next.js blogs → **Vercel OG is good enough and free**
- Raw URL → PNG at scale → **SnapRender / ScreenshotOne / Urlbox price war**
- Full creative automation (video, PDF comps, drag editor) → **Bannerbear / Placid / Orshot**

ForgeKit wins when the buyer wants **live site fidelity in the card/embed** (real UI, not JSX text layout) **plus** a hosted URL that refreshes without owning infra.

---

## 3. Competitors + URLs

Sources retrieved **2026-09-04**. Prices change; treat as published floors.

### 3.1 Summary matrix

| Vendor | Category | Public floor | Live URL embed | OG / social cards | Screenshot of live site | Template editor | Notes |
|--------|----------|--------------|----------------|-------------------|-------------------------|-----------------|-------|
| **Bannerbear** | Image/video/PDF automation API | **$49**/mo (1K credits) | Instant URLs (Scale+) | Strong (templates) | Via template layers, not “watch my site” | Yes (workspace) | ~$1M ARR class; MCP; Zapier-heavy |
| **Placid** | Creative automation | **$19**/mo (500 credits) | URL API | Strong | Limited (template-first) | Drag editor + Studio | Credits roll over; VIP $249 |
| **Framiq** | AI marketing assets from screenshots | Chrome ext + SaaS | No (export assets) | OG from screenshots | Capture via extension | AI brand-aware | Early; site flaky; not API-embed |
| **Screenshot Pro / Screenshots Pro** | Beautify extensions | One-time / IAP | No | Aspect ratios for social | Local capture | Frames/gradients | Not a hosted embed product |
| **SnapRender** | Screenshot API | Free 200 → **$9**/2K | Signed URLs | DIY via capture | Core | No | Closest cheap shot API; cache free |
| **Microlink** | Meta + screenshot + embed | Free 25/day → **$49**/mo Pro | **Best-in-class** `embed=` | OG via screenshot URL | Core | No | Primary embed rival |
| **Vercel OG** (`@vercel/og`) | DIY OG library | **$0** (fn limits) | N/A | Excellent for text/JSX cards | No Chromium | Code-as-template | Free competitor for *text* OG |
| **HTML/CSS to Image (HCTI)** | HTML→image + screenshots | Free 50 → **$14**/1K | Stable OG URL pattern | Strong | Yes | Templates | Closest “OG URL as product” peer |
| **ForgeKit (today)** | Utility API | Credits / x402 | Link-preview widget only | 3 OG templates | Async screenshot jobs | 3 built-in | Pack not SKU’d yet |

### 3.2 Bannerbear

- **Sites:** [bannerbear.com](https://www.bannerbear.com/) · [Pricing](https://www.bannerbear.com/v5/pricing/)
- **Pricing (2026):** Automate **$49**/mo (1,000 credits); Scale from **$149**/mo (10,000+); Enterprise from **$299**/mo (50,000+)
- **Revenue signal:** Bootstrapped solo API; public milestones historically ~$10K→$27K MRR (2021); later third-party estimates cluster around **~$1M ARR** / peak ~$53K MRR class (Yongfook stopped live dashboards — treat as approximate)
- **Strengths:** Instant URLs, workflows, Zapier/Make, MCP, animations/video, mature docs
- **Gap for ForgeKit:** Not built for “keep showing *my live product URL*” as a portfolio embed; heavy creative automation vs freshness-of-site

### 3.3 Placid

- **Sites:** [placid.app](https://placid.app/) · [API](https://placid.app/solutions/api) · [Pricing](https://placid.app/pricing)
- **Pricing:** Basic **$19** (500 credits); Pro **$39** (2,500); Business **$89** (25,000); VIP **$249** (100,000); yearly −2 months; unused credits roll (cap ~2×)
- **Strengths:** Editor, Studio forms, nocode, URL API for OG meta
- **Gap:** Template-first; not a directory/portfolio live-embed product

### 3.4 Framiq / “Framiw”

- **Sites:** [framiq.app](https://framiq.app/) (deployment intermittently 404 as of research date) · [Chrome extension](https://chromewebstore.google.com/detail/framiq-ai-marketing-asset/deognofmlfobplppkmgdmpcgdklojlep) · blog e.g. [OG size guide](https://framiq.app/blog/og-image-size-dimensions-guide-2026)
- **Note:** User alias “Framiw” maps to **Framiq** (AI marketing asset generator from product screenshots). No separate Framiw vendor found.
- **Model:** Extension capture → AI branded OG / social / mockups
- **Gap:** Export workflow, not hosted auto-refresh embeds or developer OG URL API

### 3.5 Screenshots Pro / Screenshot Pro

- **Examples:** Chrome “Screenshot Pro” beautifiers (frames, gradients, social aspect ratios); [Full Page Screenshot Pro](https://www.fullpagescreenshot.pro/) (~**$19.99** one-time)
- **Model:** Local/extension capture + polish → PNG download
- **Gap:** No CDN, no refresh cron, no `og:image` hosting — validates *aesthetic* demand (frames, mockups), not the hosted SKU

### 3.6 SnapRender

- **Sites:** [snap-render.com](https://snap-render.com/) · [Pricing](https://snap-render.com/pricing) · [Docs](https://snap-render.com/docs)
- **Pricing:** Free **200**/mo; Starter **$9**/2K; Growth **$29**/10K; Business **$79**/50K; Scale **$199**/200K; cached hits free
- **Strengths:** Signed URLs for email/docs; agent/MCP messaging; aggressive unit price
- **Gap:** API-first, not a branded embed script + social card pack UX; no OG template product

### 3.7 Microlink (primary embed competitor)

- **Sites:** [microlink.io](https://microlink.io/) · [Pricing](https://microlink.io/pricing) · [Embed guides](https://microlink.io/docs/guides/embed) · [Screenshot embedding](https://microlink.io/docs/guides/screenshot/embedding)
- **Pricing:** Free **25 req/day**; Pro from **$49**/mo (~46K–420K); Enterprise custom (dedicated CDN, S3, SLA)
- **Strengths:** `embed=screenshot.url` turns API URL into `<img src>`; TTL / `staleTtl` stale-while-revalidate; metadata + link SDK; global edge cache
- **Gap:** $49 floor is steep for indie portfolio use; product is general link intelligence, not “Social Card Pack” templates + browser chrome frames as a SKU; no ForgeKit badge loop / agent x402 bundle

### 3.8 Vercel OG (free competitor — critical risk)

- **Docs:** [OG Image Generation](https://vercel.com/docs/og-image-generation) · npm [`@vercel/og`](https://www.npmjs.com/package/@vercel/og)
- **Pricing:** Library free; usage = Function invocations / fluid compute (Hobby includes large invocation allowance)
- **Strengths:** Zero vendor lock for Next.js; JSX control; CDN cache headers; community default for blogs/docs
- **What it does *not* do:** Capture a live third-party product UI; provide a no-code/hosted URL for non-Vercel stacks; manage refresh of *site* screenshots; serve portfolio embeds on arbitrary static hosts

**Implication:** Compete on **live screenshot fidelity + hosted pack**, never on “generate a title+gradient card on Next.js.”

### 3.9 HTML/CSS to Image (HCTI)

- **Sites:** [htmlcsstoimage.com](https://htmlcsstoimage.com/) · [Pricing](https://htmlcsstoimage.com/pricing)
- **Pricing:** Free **50**/mo; Basic from **$14**/1K, **$29**/3K, **$69**/10K; Pro **$149**/30K+; Scale into hundreds of $; overages ~**$10**/1K
- **Strengths:** Explicit “Dynamic Open Graph Images” with stable URL pattern; HTML templates; screenshots; MCP; Zapier
- **Gap:** Less portfolio-embed UX; less agent/x402 narrative; ForgeKit can undercut on indie pack price while bundling screenshot quality + badge growth

### 3.10 Adjacent (watch list)

| Vendor | Why watch | URL |
|--------|-----------|-----|
| Orshot | Bannerbear/Placid alternative, aggressive pricing | [orshot.com](https://orshot.com/) |
| OG Forge | Hosted OG API, free tier | comparison writeups vs Vercel OG |
| ScreenshotOne / Urlbox / ApiFlash | Commodity screenshot | existing ForgeKit compare/pseo surface |
| Cloudinary / imgix | Image CDN + overlays (enterprise) | overkill for indie pack |

---

## 4. Existing ForgeKit assets

Reuse before inventing:

| Asset | Location / note | Pack role |
|-------|-----------------|-----------|
| Screenshot API | `src/app/api/v1/screenshot/route.ts` (async job, SSRF, watermark) | Capture engine |
| OG API | `src/app/api/v1/og/route.ts` + `src/lib/og-image.tsx` | Card engine (3 templates today) |
| Badge overlay | `src/lib/badge.ts` | Free-tier viral loop on embeds/cards |
| Widget + publishable keys | `public/widget.js`, `/embed/link-preview`, `pk_live_` | Extend to `data-type="live-embed"` |
| Usage metering | `recordUsage`, Stripe commits (runner-up #4) | Meter refreshes + card renders |
| Asset/CDN patterns | [asset-pipeline-playbook.md](../playbooks/asset-pipeline-playbook.md) | Long `s-maxage`, URL versioning for scrapers |
| pSEO surface | `/screenshots/[site]`, `/tools/og`, `/tools/screenshot` | Demand + demo + SEO |

**Gap to close for the SKU:** sync/CDN image URLs (not only async jobs), refresh scheduler, embed chrome frames, multi-size social presets, dashboard “copy embed / copy meta tags,” and Stripe plan entitlements.

---

## 5. Product architecture

### 5.1 System diagram

```
┌─────────────────────────────────────────────────────────────────┐
│ Indie site / directory / portfolio                               │
│  <script src="…/widget.js" data-type="live-embed" …>             │
│  <img src="https://cdn.forgekit…/e/{id}.webp">                   │
│  <meta property="og:image" content="https://cdn…/og/{id}.png">   │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                    CDN (R2/S3 + Cloudflare or Vercel Blob)
                                │
┌───────────────────────────────▼─────────────────────────────────┐
│ ForgeKit Edge / App                                              │
│  GET /e/{embedId}          → redirect or stream cached WebP/PNG  │
│  GET /card/{cardId}.png    → OG/Twitter preset (1200×630 etc.)   │
│  GET /api/v1/og            → existing template OG (compat)       │
│  POST /api/v1/embeds       → create embed (URL, TTL, frame)      │
│  POST /api/v1/cards        → create social card workflow         │
│  Cron /api/cron/embeds     → refresh due embeds (stale-while-revalidate) │
└───────────────────────────────┬─────────────────────────────────┘
                                │
                    Capture workers (existing screenshot jobs)
                                │
                    Chromium → sharp → WebP/PNG → object store
```

### 5.2 Live Product Embed

**Developer experience (MVP):**

```html
<!-- Option A: script widget (extends public/widget.js) -->
script
  src="https://useforgekit.dev/widget.js"
  data-type="live-embed"
  data-api-key="pk_live_…"
  data-url="https://myproduct.com"
  data-frame="browser-light"
  data-refresh="7d"
/>

<!-- Option B: stable CDN img (preferred for directories / CWV) -->
<img
  src="https://cdn.useforgekit.dev/e/emb_abc123.webp"
  alt="My Product"
  width="1280"
  height="800"
  loading="lazy"
/>
```

**Behavior:**

| Concern | Spec |
|---------|------|
| **Create** | Dashboard or `POST /api/v1/embeds` with target URL, viewport, frame, refresh TTL |
| **First paint** | Capture on create; return CDN URL immediately after first success (or placeholder blur) |
| **Refresh** | Cron selects embeds where `next_refresh_at <= now`; capture in background; atomic swap object key / version query |
| **Serve** | CDN HIT with `Cache-Control: public, s-maxage=…, stale-while-revalidate=…`; never block page on Chromium |
| **Auth** | `pk_live_` scoped to `liveEmbed` (+ optional domain allowlist) |
| **Abuse** | SSRF (`assertSafeUrl`), per-key QPS, max embeds/plan, blocklist private IPs |
| **Free tier** | Watermark / “Made with ForgeKit” corner (badge.ts); limited embeds + slow TTL |
| **Paid** | Remove badge; faster TTL (daily/hourly on higher tiers); custom frames |

**Frames (MVP set):** `none` · `browser-light` · `browser-dark` · `device-desktop` (simple CSS/SVG chrome composited via sharp — validates Screenshot Pro aesthetic demand without a design tool).

### 5.3 Social Card Pack (/og workflows)

Two modes behind one “card” object:

| Mode | Engine | When to use |
|------|--------|-------------|
| **Template card** | Existing `/api/v1/og` (`default` / `gradient` / `minimal` → expand to 6–8 presets) | Blog posts, changelog, docs — *text* layouts (where Vercel OG also wins — see risks) |
| **Live shot card** | Screenshot at **1200×630** (and Twitter large card) of URL or path | Product pages, SaaS marketing, directories — *UI fidelity* (Vercel OG cannot) |

**Stable meta tags (MVP):**

```html
<meta property="og:image" content="https://cdn.useforgekit.dev/card/crd_xyz.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="https://cdn.useforgekit.dev/card/crd_xyz.png" />
```

**Workflows (product, not just endpoints):**

1. **URL → card** — paste product URL → choose live-shot or template → copy meta snippet  
2. **CMS / webhook** — `POST` on publish (title, description, optional screenshot URL) → bust version hash  
3. **Batch directory** — CSV/API of N sites → N embeds + optional OG cards (Growth/Agency tier)  
4. **Preview tool** — `/tools/social-card` (extend `/tools/og`) with Facebook/X/LinkedIn/Slack mock frames  

**Cache / scraper note:** Social platforms ignore TTLs aggressively — **version the URL** (`?v={contentHash}`) when content changes ([asset-pipeline-playbook](../playbooks/asset-pipeline-playbook.md)).

### 5.4 Data model (sketch)

```
embeds (
  id, user_id, target_url, viewport_w, viewport_h,
  frame, refresh_ttl_seconds, next_refresh_at,
  cdn_key, content_hash, status, badge, created_at
)

social_cards (
  id, user_id, mode ['template'|'live'],
  title, description, template, source_url,
  width, height, cdn_key, content_hash,
  refresh_ttl_seconds, next_refresh_at, created_at
)

embed_refresh_events (embed_id, started_at, ok, latency_ms, error)
```

### 5.5 Cost model (unit economics)

Rough COGS assumptions for planning (tune with Browserless/Chromium meter):

| Event | Est. COGS | Notes |
|-------|-----------|-------|
| Fresh Chromium capture | $0.002–0.01 | Align with ForgeKit credit economics |
| CDN egress / storage | ≪$0.001 / view | Dominated by cache HITs |
| Template OG (`ImageResponse`) | ~$0 (fn) | Cheap vs Chromium |

**Rule:** Price plans so included *refreshes* (not page views) stay **&lt;25% of list** at 2× expected usage. Page views of cached CDN assets should be near-free — that is the Microlink lesson (`staleTtl`).

---

## 6. Revenue model ($12–$49/mo)

### 6.1 Proposed SKUs

| Plan | Price | Live embeds | Refresh | Social cards | Badge | Target |
|------|-------|-------------|---------|--------------|-------|--------|
| **Free** | $0 | 1 embed | 14-day | 3 template cards / mo | Yes | Try + viral |
| **Starter** | **$12**/mo | 5 embeds | 7-day | 50 cards / mo (template or live) | No | Solo indie portfolio |
| **Maker** | **$29**/mo | 25 embeds | 24h | 300 cards / mo | No | Directory / small agency |
| **Studio** | **$49**/mo | 100 embeds | 6–12h | 1,500 cards / mo + webhook | No | Agency / SaaS marketing |

Annual: **2 months free** (industry default — Placid/SnapRender pattern).

Optional add-ons (Y2): white-label domain, team seats, SLA, custom frames pack ($9).

### 6.2 Why this ladder

| Anchor | Comparison |
|--------|------------|
| $12 | Above SnapRender Starter ($9 raw shots); below HCTI Basic ($14) — pack UX justifies +$3 vs pure API |
| $29 | Matches SnapRender Growth / Placid-ish mid; under Microlink Pro ($49) for embed-heavy indies |
| $49 | Parity with Bannerbear Automate / Microlink Pro entry — positioned as *full pack* not 1K creative credits |

### 6.3 Year-1 scenarios (MRR)

| Scenario | Paying accounts | Mix | MRR | ARR |
|----------|-----------------|-----|-----|-----|
| Conservative | 40 | 25×$12 + 12×$29 + 3×$49 | ~$795 | ~$9.5K |
| Base | 120 | 70×$12 + 40×$29 + 10×$49 | ~$2.5K | ~$30K |
| Upside | 300 | 150×$12 + 120×$29 + 30×$49 | ~$6.7K | ~$80K |

**Passive quality:** ★★★★ after month 3 (cron + CDN). Support load rises with directories scraping many URLs — enforce plan caps hard.

### 6.4 Relationship to existing ForgeKit billing

- Pack subscription **includes** a refresh/card quota; overage burns existing API credits *or* soft-blocks with upgrade CTA (prefer soft-block like Placid to avoid surprise bills for indies).
- Cross-sell banner: “Need on-demand shots? Same key works with `/api/v1/screenshot`.”
- x402: optional micropay for one-off card generation for agents (secondary; humans are primary ICP for this SKU).

---

## 7. MVP scope vs non-goals

### 7.1 MVP (ship to charge $12)

- [ ] `POST/GET/DELETE /api/v1/embeds` + dashboard CRUD
- [ ] CDN-hosted WebP/PNG with stable `/e/{id}` URL
- [ ] Refresh cron (7d default) + `next_refresh_at`
- [ ] `widget.js` `data-type="live-embed"` + iframe/img fallback
- [ ] Browser chrome frames (2 styles)
- [ ] Social cards: extend OG templates to **6 presets** + **live-shot 1200×630** mode with CDN URL
- [ ] Copy-paste meta tag snippet + simple preview page
- [ ] Stripe Starter $12 + Maker $29 (Studio can wait for 60d)
- [ ] Free tier: 1 embed, watermark, 14d refresh
- [ ] SSRF, domain allowlist option, usage caps
- [ ] Landing: `/products/live-embed` (or `/tools/live-embed`) with demo of forgekit’s own homepage

### 7.2 Explicit non-goals (MVP)

- Drag-and-drop template editor (Placid/Bannerbear territory)
- Video / animation / PDF creative automation
- Full Microlink-style metadata/link SDK
- White-label custom domains
- Guaranteed sub-hour refresh (COGS + abuse)
- Competing with Vercel OG on “blog title cards for Next.js”

### 7.3 Fast-follows (post-MVP)

- Slack/Discord unfurl test harness
- Webhook on publish (CMS)
- Batch CSV for directories
- Device mockup frames (phone)
- Zapier/Make “create card” actions
- MCP tools: `forgekit_create_embed`, `forgekit_create_social_card`

---

## 8. 30 / 60 / 90 day plan

### Days 0–30 — Foundations + paid Starter

| Week | Deliverable |
|------|-------------|
| 1 | Schema + CDN bucket; capture pipeline writes to object store; `GET /e/{id}` |
| 2 | Embed API + dashboard; refresh cron; free watermark path |
| 3 | Live-shot social card 1200×630 + meta snippet UI; extend OG presets |
| 4 | Stripe $12/$29; landing + docs; 10 design-partner invites (indie makers) |

**Exit gate (30):** ≥5 paying or firmly committed design partners **or** ≥50 free embeds created with ≥20% weekly returning creators.

### Days 31–60 — Pack UX + Maker tier proof

| Focus | Deliverable |
|-------|-------------|
| Reliability | Refresh success rate ≥98%; stale-while-revalidate; alerting |
| UX | Preview mock social frames; frame picker; allowlist domains |
| GTM | Show HN / Indie Hackers post; directory outreach (see §9) |
| Pricing | Enable $49 Studio if ≥3 customers hit Maker caps |

**Exit gate (60):** ≥$500 MRR **or** clear qualitative PMF (NPS-style “very disappointed” ≥40% among users with ≥2 embeds).

### Days 61–90 — Distribution + automation

| Focus | Deliverable |
|-------|-------------|
| Growth | Badge CTR dashboard; referral credit for embed installs |
| Integrations | Webhook + Zapier skeleton; MCP tools |
| Content | pSEO: “auto-updating portfolio screenshot embed,” “OG image API vs Vercel OG” comparison (honest) |
| Ops | COGS dashboard (captures/mo vs MRR); abuse playbook |

**Exit gate (90):** See [acceptance & kill](#11-acceptance-criteria--kill-switches).

---

## 9. GTM — indie makers

### 9.1 ICP (ranked)

1. **Solo SaaS / indie hackers** with a personal site + Product Hunt / X launches — need OG that shows *real UI*  
2. **Freelance / tiny agencies** showcasing 5–25 client sites on a portfolio  
3. **Curated directories / “awesome” lists** that currently hotlink or use stale screenshots  
4. **DevTool marketers** shipping changelogs who want live-shot cards without Figma  

**Not primary ICP:** Large marketing teams needing Bannerbear-scale creative ops; Next.js-only blogs happy with `@vercel/og`.

### 9.2 Channels

| Channel | Tactic | Success signal |
|---------|--------|----------------|
| **Product-led** | Free 1-embed forever + badge | Badge-attributed signups |
| **Show HN / IH** | “I built auto-refreshing portfolio embeds” | Front page → trial spike |
| **Directory owners** | Offer Maker plan credit for featuring ForgeKit | 1–2 logos-as-customers |
| **Templates** | Astro/Hugo/Next portfolio starters with embed snippet | GitHub stars + forks |
| **SEO / pSEO** | Alternatives pages vs Microlink embed, HCTI OG, Bannerbear | Organic trials |
| **X / Bluesky** | Before/after stale PNG vs live embed | Saves + quote posts |
| **Cross-sell** | In-app for existing screenshot/OG API users | Highest conversion |

### 9.3 Messaging

- **Primary:** “Your portfolio screenshots update themselves.”  
- **Secondary:** “OG cards from your live product URL — not a Figma export.”  
- **Vs Vercel OG (honest):** “Use Vercel OG for blog titles. Use ForgeKit when the card should show the actual product.”  
- **Vs Microlink:** “Indie-priced embeds + social card pack, one ForgeKit key.”

### 9.4 First 10 design-partner asks

1. Personal portfolio with ≥3 project links  
2. Agency case-study index  
3. Tiny SaaS marketing site (OG live-shot)  
4. Launch directory / “tools we like” page  
5. Open-source project README gallery  
6. No-code builder customer showcase  
7. DevRel docs homepage card  
8. Newsletter “tools” roundup static site  
9. Student / bootcamp project gallery  
10. Existing ForgeKit API customer with OG usage  

Offer: 90 days Maker free → convert at $29 or feedback exit interview.

---

## 10. Risks (esp. Vercel OG)

| Risk | Severity | Mitigation |
|------|----------|------------|
| **Vercel OG / `next/og` is free for text cards** | **High** | Do not sell template-only OG as the wedge. Lead with **live-shot cards + embeds**. Template OG is a convenience, not the moat. Comparison content must say when DIY is enough |
| Microlink owns embed mental model | High | Undercut Pro floor ($12–$29); simpler “portfolio” narrative; bundle frames + cards; badge virality |
| SnapRender/ScreenshotOne race to $0.001/shot | Med | Sell refresh *subscription* + CDN URL, not metered shots as hero metric |
| Bannerbear/Placid brand gravity for “automated images” | Med | Stay out of editor/video; partner narrative “screenshots that stay fresh” |
| Chromium COGS if customers set hourly refresh | High | Hard TTL floors by plan; charge Studio for sub-daily; cache HIT free |
| Social scrapers cache forever | Med | Versioned URLs + “Refresh & bust cache” button + docs for FB/X debugger |
| SSRF / open proxy abuse via public embeds | High | Existing `assertSafeUrl`; publishable key scopes; domain allowlist; WAF rate limits |
| Framiq-style AI “make it pretty” expectation | Low | Optional frames only in MVP; AI beautify deferred |
| Dilution vs higher-ranked monetization bets (#1–#3) | Med | Cap eng to 30/60/90 gates; kill early if gates miss (this is #6) |

### Positioning one-liner vs free Vercel OG

> **Vercel OG** = generate a *designed* card from props in your Next.js app.  
> **ForgeKit Live Card** = host a *photograph of your live product* that refreshes on a schedule, works from any stack, and doubles as a portfolio embed.

If a prospect only needs title+subtitle on a gradient, **tell them to use Vercel OG**. Trust &gt; forced conversion.

---

## 11. Acceptance criteria & kill switches

### 11.1 Ship acceptance (MVP done)

- [ ] Paying customer can create an embed and paste a CDN `<img>` that survives a hard refresh with cache HIT headers  
- [ ] Refresh cron updates image within TTL ±1h without customer action  
- [ ] Social card URL validates in Facebook Sharing Debugger and X Card Validator (manual checklist)  
- [ ] Free embed shows ForgeKit badge; paid removes it  
- [ ] Stripe checkout live for ≥2 plans; entitlement enforced server-side  
- [ ] SSRF test suite green; no private-IP captures in staging  

### 11.2 Go / scale criteria (keep investing)

| Metric | Target by day 90 |
|--------|------------------|
| MRR from pack SKUs | **≥ $1,000** |
| Paid conversion free→paid | **≥ 3%** of activated free embeds |
| Refresh success rate | **≥ 98%** |
| Gross margin (pack) | **≥ 70%** |
| Support tickets / 100 embeds | **&lt; 5**/mo |
| Badge-attributed visits | Measurable upward trend |

### 11.3 Kill / pivot switches (stop or fold into API)

Kill or collapse into “docs recipes on existing APIs” if **any** of:

1. **Day 60:** &lt; $200 MRR **and** &lt; 30 activated free embeds  
2. **Day 90:** &lt; $500 MRR **and** qualitative interviews show buyers only wanted cheaper raw screenshots (→ lose to SnapRender)  
3. **Day 90:** ≥70% of paid usage is template-only OG with zero live embeds (→ Vercel OG ate the wedge; stop marketing template OG as product)  
4. COGS &gt; 40% of pack revenue after TTL enforcement (infra failure)  
5. Higher-priority leads (#1–#3) need the same eng seats and pack is not at go criteria  

**Pivot options before full kill:**

- A) Embed-only ($12) — drop social card marketing  
- B) Card-only live-shot OG ($12) — drop portfolio widget  
- C) Open-source embed snippet + paid refresh API (PLG)  

---

## 12. Key sources

### Competitors

- Bannerbear pricing: https://www.bannerbear.com/v5/pricing/  
- Bannerbear ARR narrative (third-party / founder history): operator writeups ~$1M ARR class; treat as approximate  
- Placid: https://placid.app/ · https://placid.app/pricing  
- Framiq: https://framiq.app/ · Chrome Web Store listing  
- SnapRender: https://snap-render.com/pricing · https://snap-render.com/docs  
- Microlink: https://microlink.io/pricing · https://microlink.io/docs/guides/embed  
- Vercel OG: https://vercel.com/docs/og-image-generation · https://www.npmjs.com/package/@vercel/og  
- HTML/CSS to Image: https://htmlcsstoimage.com/pricing  

### Internal

- OG route: `src/app/api/v1/og/route.ts`  
- Screenshot route: `src/app/api/v1/screenshot/route.ts`  
- Widget: `public/widget.js`  
- Growth shipped: [growth-and-conversion.md](../done/growth-and-conversion.md)  
- Asset caching: [asset-pipeline-playbook.md](../playbooks/asset-pipeline-playbook.md)  
- Badge / embed loops: [growth-loops-playbook.md](../playbooks/growth-loops-playbook.md)  

---

## Backlog checklist (condensed)

### P0 — MVP

- [ ] Embeds table + CDN delivery  
- [ ] Refresh cron  
- [ ] widget.js live-embed  
- [ ] Live-shot social cards + meta copy UI  
- [ ] Stripe $12 / $29  
- [ ] Landing + docs  

### P1 — Pack completeness

- [ ] Studio $49 + webhooks  
- [ ] Social preview mocks  
- [ ] Domain allowlist UX  
- [ ] COGS / refresh dashboard  

### P2 — Distribution

- [ ] MCP tools  
- [ ] Zapier  
- [ ] Portfolio starter templates  
- [ ] Honest “vs Vercel OG / vs Microlink” pages  

---

**Priority vs other monetization:** After #1–#3 and indexation gates; parallel only if eng capacity spare or a design partner pulls it forward. Rank **#6** — do not starve Agent Ship Verification, pSEO compounding, or Benchmark Data for this pack.
