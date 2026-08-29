# ForgeKit Growth Loops Playbook

> A complete, research-backed playbook for viral growth, built-in distribution, and automated conversion - tailored for a developer utility API/SaaS.

---

## Table of Contents

1. [Viral & Organic Growth Loops](#1-viral--organic-growth-loops)
2. [Built-In Distribution Mechanisms](#2-built-in-distribution-mechanisms)
3. [Email Automation Sequences](#3-email-automation-sequences)
4. [Usage-Based Upsell Triggers](#4-usage-based-upsell-triggers)
5. [Social Proof Mechanisms](#5-social-proof-mechanisms)
6. [Build In Public Strategy](#6-build-in-public-strategy)
7. [Automated SEO Content Loops](#7-automated-seo-content-loops)
8. [API Docs as a Growth Channel](#8-api-docs-as-a-growth-channel)
9. [Implementation Priority Matrix](#9-implementation-priority-matrix)

---

## 1. Viral & Organic Growth Loops

### 1A. "Powered by ForgeKit" Watermark/Badge

**How it works:** Every free-tier output (OG images, screenshots, PDFs) carries a small, tasteful "Made with ForgeKit" badge that links back to a dedicated landing page.

**Why it works:** This is the single highest-ROI growth loop for tools that produce public-facing artifacts. The free user becomes an unpaid distribution channel. Every output is a micro-billboard reaching the exact audience that would use the tool.

**Proven results:**
- **Tally** (form builder) grew to $2M ARR almost entirely on this loop. 3% of free users convert to the $29/mo paid plan.
- **Webflow**'s "Made in Webflow" badge generated 100,000+ backlinks from unique domains - more than most companies achieve with years of SEO investment.
- **Calendly**'s booking page badge drives ~70% of new signups from existing user shares.
- **Loom**'s watermarked videos turned every recording into a product demo for recipients.
- **Senja** (testimonial tool) uses the same pattern on embedded widgets.

**Implementation spec:**

```typescript
interface BadgeConfig {
  text: "Made with ForgeKit" | "Powered by ForgeKit";
  position: "bottom-right" | "bottom-center" | "footer";
  link: "https://useforgekit.dev?utm_source=badge&utm_medium=output&utm_campaign={output_type}";
  removable: boolean; // true on paid plans only
  style: "minimal" | "logo-only";
}

// For OG images: SVG overlay in bottom-right corner
// For PDFs: small footer line on last page
// For screenshots: subtle corner badge
// For embeddable widgets: linked footer text
```

**Design rules:**
1. Badge must be visible but professional - a quality stamp, not an ad
2. Badge is clickable and links to a dedicated landing page with UTM params per output type
3. Badge removal is the primary paid-plan incentive (not a punishment)
4. Landing page is optimized for the specific use case the viewer just experienced

**Metrics to track:**
- Badge impressions (views across all user outputs)
- Badge click-through rate (target: >0.5%)
- Badge-to-signup conversion rate (target: >2%)
- Free-to-paid conversion driven by badge removal desire

**Expected impact:** ★★★★★ (Highest leverage - compounds indefinitely)

---

### 1B. Embeddable Widgets That Link Back

**How it works:** Provide drop-in widgets (status pages, image galleries, testimonial walls, analytics dashboards) that users embed on their own sites, each carrying a ForgeKit attribution link.

**Why it works:** Every embed is a permanent, contextual backlink on a domain that already has relevant traffic. Unlike ads, these widgets provide genuine value to the end viewer.

**Proven examples:**
- **Intercom**'s chat widget logo drives millions of impressions monthly
- **Typeform**'s branded survey embeds created a viral awareness loop
- **Senja**'s free testimonial widgets carry "Powered by Senja" badges

**Implementation spec:**

```html
<!-- User embeds this on their site -->
<script src="https://cdn.useforgekit.dev/widget.js"
  data-type="og-preview"
  data-api-key="pk_live_xxx">
</script>
<!-- Renders widget with subtle "⚡ ForgeKit" footer link -->
```

**Key details:**
- Widget loads async (no performance penalty for host site)
- Attribution link uses `rel="dofollow"` for SEO value
- Paid plans can white-label or remove attribution
- Each widget type links to a use-case-specific landing page

**Expected impact:** ★★★★☆ (Strong SEO + awareness compounding)

---

### 1C. Referral Program (Credits for Referrals)

**How it works:** Every user gets a unique referral link. When someone signs up via that link and activates (makes their first API call), both referrer and referee get free API credits.

**Referral reward structure:**
| Event | Referrer Gets | Referee Gets |
|-------|--------------|--------------|
| Signup | - | 500 free API calls |
| First API call (activation) | 1,000 free API calls | - |
| Upgrade to paid | 1 month free | 20% off first month |

**Implementation approach:**
- Use a service like Referbly or Cello for infrastructure (fraud detection, escrow, tracking)
- Embed referral widget in dashboard at high-sentiment moments (after successful API call, after project milestone)
- Trigger referral prompt right after the user creates value, never before
- Pre-populate share messages with the user's usage context

**Anti-fraud measures:**
- Self-referral detection via device fingerprinting
- Email domain clustering (block mass signups from same domain)
- Velocity abuse detection (too many referrals too fast)
- Escrow window before credits release (7 days)

**Expected impact:** ★★★☆☆ (Solid but requires active user participation)

---

### 1D. API Response Headers That Credit the Service

**How it works:** Every API response includes custom headers that credit ForgeKit, making the brand visible to developers inspecting network traffic, debugging, or building on top of the output.

```http
HTTP/2 200
X-Powered-By: ForgeKit/v2
X-ForgeKit-Credits-Remaining: 847
X-ForgeKit-Plan: free
X-ForgeKit-Docs: https://useforgekit.dev/docs
Link: <https://useforgekit.dev>; rel="service"
```

**Why it works:** Developers constantly inspect headers when debugging integrations. This is passive brand exposure at zero cost in the exact context where developers are evaluating tools.

**Expected impact:** ★★☆☆☆ (Low effort, low but consistent passive exposure)

---

### 1E. Generated Assets With Metadata

**How it works:** Every generated image, PDF, or file includes ForgeKit metadata in the file itself.

**Implementation:**
- **Images (PNG/JPEG):** EXIF `Software` field → "ForgeKit (https://useforgekit.dev)"
- **PDFs:** PDF metadata `Creator` and `Producer` fields → "ForgeKit"
- **SVGs:** XML comment with attribution
- **OG images:** `<meta>` tag in generated HTML previews

```typescript
// EXIF metadata injection for generated images
const metadata = {
  Software: "ForgeKit (https://useforgekit.dev)",
  Creator: "ForgeKit OG Image API",
  Copyright: `Generated by ForgeKit for ${customerDomain}`,
};
```

**Why it works:** When developers right-click "Inspect" on a well-designed OG image or download a PDF, they find the tool that made it. This creates a passive discovery loop among technical users who frequently inspect assets.

**Expected impact:** ★★☆☆☆ (Niche but zero-cost and compounds over time)

---

## 2. Built-In Distribution Mechanisms

### The Core Principle

The strongest distribution comes from making your product more valuable when shared. Every output ForgeKit generates should carry attribution that feels like a quality stamp, not marketing.

### 2A. OG Image Attribution

Every OG image generated via the API includes a small "Made with ForgeKit" text in the bottom-right corner (free tier only).

```
┌──────────────────────────────────┐
│                                  │
│     Your Blog Post Title         │
│     Your description here        │
│                                  │
│                                  │
│                   Made with ⚡FK │
└──────────────────────────────────┘
```

**Distribution math:** If a free user's OG image appears in 100 tweet cards/day, and the badge click-through is 0.3%, that's 9 new visitors/day from one user. With 1,000 free users producing OG images, that's 9,000 visits/day - at zero marginal cost.

### 2B. PDF Footer Credits

Every PDF generated on the free tier includes a minimal footer on the last page:

```
Generated with ForgeKit - useforgekit.dev/pdf
```

**Key:** The footer links to a PDF-specific landing page that showcases ForgeKit's PDF generation capabilities with a live demo.

### 2C. Screenshot Watermarks

Screenshots taken via the API include a small, semi-transparent "ForgeKit" logo in the bottom corner. This is removable on paid plans.

### 2D. Email Preview Cards

When ForgeKit-generated OG images appear in Slack, Discord, or iMessage previews, the card itself becomes a distribution vehicle. The attribution is part of the image, so it travels everywhere the link goes.

### Expected Impact of Built-In Distribution (Combined)

| Channel | Monthly Impressions (at 1K free users) | Est. Click-Through | Est. New Signups |
|---------|----------------------------------------|-------------------|-----------------|
| OG Images in social | 500K–2M | 0.3% | 300–1,200 |
| PDF footers | 10K–50K | 0.5% | 10–50 |
| Screenshot watermarks | 50K–200K | 0.2% | 20–80 |
| Embedded widgets | 100K–500K | 0.4% | 80–400 |
| **Total** | **660K–2.75M** | - | **410–1,730** |

---

## 3. Email Automation Sequences

### Architecture: Event-Driven, Not Calendar-Driven

The critical insight from 2026 research: behavioral trigger emails generate **3.8x higher conversion rates** than scheduled drip campaigns (Intercom SaaS engagement data). 60% of users who don't experience core value within 72 hours are permanently lost (Totango).

### Sequence 1: Onboarding Activation (Days 0–7)

| # | Trigger | Email | CTA | Skip If |
|---|---------|-------|-----|---------|
| 1 | Signup (immediate) | Welcome + quick-start link | "Make your first API call in 60 seconds" | - |
| 2 | 24h post-signup, no API call | Activation nudge | "Here's a curl command to try right now" | User already made first API call |
| 3 | First API call made | Milestone celebration | "Nice! Here are 3 things to try next" | - |
| 4 | 48h post-signup, no second API call | Use-case inspiration | "Here's how [Company X] uses ForgeKit" | User has made 2+ calls |
| 5 | 7 days post-signup, activated | Weekly usage digest | Show usage stats + "Share ForgeKit, get credits" | User inactive |

**Key implementation detail:** Query the user's state at send-time, not at trigger-time. This prevents irrelevant emails if the user activated between trigger and send.

```typescript
// Pseudocode for behavioral email trigger
async function onboardingCheck(userId: string) {
  const user = await getUser(userId);
  const apiCalls = await getApiCallCount(userId, { since: user.createdAt });

  if (apiCalls === 0 && hoursSince(user.createdAt) >= 24) {
    await sendEmail(userId, "activation-nudge", {
      quickStartUrl: `https://useforgekit.dev/docs/quickstart?uid=${userId}`,
      curlExample: generateCurlExample(user.apiKey),
    });
  }
}
```

### Sequence 2: Usage Alerts & Upgrade Nudges

| Threshold | Channel | Tone | Message |
|-----------|---------|------|---------|
| 50% of free tier used | In-app only | Informational | "You've used 500 of your 1,000 free API calls this month" |
| 75% of free tier used | Email + in-app | Helpful | "You're at 75% - here's how teams like yours use Pro" |
| 90% of free tier used | Email + in-app banner | Urgent | "You're almost at your limit - upgrade to keep building" |
| 100% (limit hit) | Email + in-app modal + API 429 response | Action required | "You've hit your free limit. Upgrade now or wait until next month" |

**Conversion benchmarks:**
- Automated upgrade prompts at usage limits convert at **8.2%** vs 2.1% for unprompted freemium conversion (Totango)
- Contextual in-app upgrade prompts convert at **25–35%** vs 2–5% for generic emails (PLG Handbook)

### Sequence 3: Win-Back (Churned/Dormant Users)

| # | Trigger | Email |
|---|---------|-------|
| 1 | No login for 14 days | "We miss you - here's what's new" + new feature highlight |
| 2 | No login for 30 days | "Your API key is still active" + use-case reminder |
| 3 | Downgraded 7 days ago | "Here's what you're missing on Pro" + specific feature comparison |
| 4 | Churned 30 days ago | "Come back and get 50% off your first month back" |

### Sequence 4: Expansion Revenue

| # | Trigger | Email |
|---|---------|-------|
| 1 | Second team member invited | "Teams that collaborate convert 2x faster - add more seats" |
| 2 | User hits feature limit (not usage) | "Unlock [feature] on Pro - it's built for what you're doing" |
| 3 | Usage growing 50% week-over-week | "You're growing fast - Pro scales with you" |

### Email Stack Recommendation

- **Transactional + behavioral:** Resend (React Email templates, webhook-driven)
- **Usage metering:** Orb or custom Postgres tracking
- **Workflow orchestration:** Knock (branch logic, multi-channel)
- **Frequency capping:** Max 2 marketing emails/week, unlimited transactional

---

## 4. Usage-Based Upsell Triggers

### The Usage Pipeline

```
┌─────────────┐    ┌──────────────┐    ┌───────────────┐    ┌──────────────┐
│ Usage Event  │───▶│ Threshold    │───▶│ Notification   │───▶│ Upgrade Flow │
│ (API call)   │    │ Check (Orb)  │    │ Engine (Knock) │    │ (Stripe)     │
└─────────────┘    └──────────────┘    └───────────────┘    └──────────────┘
```

### Trigger Definitions

```yaml
triggers:
  - name: usage_75_percent
    condition: "api_calls_this_month >= plan_limit * 0.75"
    channels: [in_app_banner]
    message_template: "informational_usage_update"
    frequency: once_per_billing_cycle
    target_roles: [owner, admin]

  - name: usage_90_percent
    condition: "api_calls_this_month >= plan_limit * 0.90"
    channels: [email, in_app_banner]
    message_template: "upgrade_suggestion"
    frequency: once_per_billing_cycle
    target_roles: [owner, admin]

  - name: usage_100_percent
    condition: "api_calls_this_month >= plan_limit"
    channels: [email, in_app_modal, api_429]
    message_template: "limit_reached"
    frequency: once_per_billing_cycle
    target_roles: [owner, admin]

  - name: feature_gate_hit
    condition: "user.attempted_feature IN paid_features"
    channels: [in_app_tooltip]
    message_template: "feature_upsell"
    frequency: max_3_per_session

  - name: velocity_accelerating
    condition: "this_week_calls > last_week_calls * 1.5"
    channels: [email]
    message_template: "growth_congratulations_with_pro_teaser"
    frequency: once_per_week
```

### Smart Paywall Design

Follow the Zoom/Slack/Dropbox pattern - limits trigger **after** the user has experienced value:

| ✅ Good Limit | ❌ Bad Limit |
|--------------|-------------|
| 1,000 API calls/month (enough to build and test) | 10 API calls/month (can't even prototype) |
| 3 projects (enough for one real use case) | 1 project (feels punitive) |
| Watermark on outputs (still usable) | Blurred outputs (not usable) |
| Team features gated (solo works fine) | Core features gated (product feels broken) |

**Key insight:** Set free-tier limits at the ~70th percentile of monthly active user usage distribution. This means 70% of users never hit the limit (they're happy free users spreading your brand), and 30% hit it regularly (they're your conversion candidates).

**Expected impact:** ★★★★★ (Direct revenue driver - 8.2% conversion at limit vs 2.1% baseline)

---

## 5. Social Proof Mechanisms

### 5A. Live Usage Counters

Display real-time or near-real-time aggregate metrics prominently on the landing page and in marketing.

**Metrics to display:**
- "10M+ API calls served" (aggregate, ever-increasing)
- "2,500+ developers building with ForgeKit" (monthly active)
- "99.97% uptime over the last 90 days" (reliability signal)
- "50M+ OG images generated" (specific to a use case)

**Implementation:**
```typescript
// Cache aggregate stats, update hourly
const stats = {
  totalApiCalls: await redis.get("stats:total_api_calls"),     // "10,847,231"
  activeDevs: await redis.get("stats:monthly_active_devs"),    // "2,547"
  uptimePercent: await redis.get("stats:uptime_90d"),          // "99.97"
  ogImagesGenerated: await redis.get("stats:og_images_total"), // "52,381,092"
};
```

**Display format:** Use animated counters that increment in real-time on the homepage (or near-real-time via WebSocket). Live counters reduce bounce rates by up to 21% (ProveSource data).

### 5B. Customer Logos (Done Right)

**Rules for effective logo walls:**
1. Group logos by use case, not randomly ("Trusted by developer teams at...")
2. Pair each logo with a one-sentence outcome quote
3. Prioritize recognizable brands in your target segment
4. Never use logos without explicit permission and context

**Format:**
```
"ForgeKit generates all our OG images - saved us 40 hours/month."
 -  [Logo] Sarah Chen, Engineering Lead at Vercel
```

**Placement:** Logos alone increase conversions by ~15%. Logos paired with specific outcome quotes increase conversions by up to 34% (ProveSource).

### 5C. Testimonials (Outcome-Driven)

**What converts:**
- Named person, real title, real company
- Specific quantified outcome ("cut our image generation pipeline from 2 hours to 5 minutes")
- Placed next to the claim it supports (not in a generic carousel)

**What doesn't convert:**
- Anonymous quotes ("A developer" - meaningless)
- Vague praise ("Great tool!" - ignored)
- Generic carousel at page bottom (nobody scrolls there)

**Placement strategy:**
| Page | Doubt Being Resolved | Proof Type |
|------|---------------------|------------|
| Homepage hero | "Is this legit?" | Usage counter + logo bar |
| Feature pages | "Does it actually do this?" | Testimonial referencing that specific feature |
| Pricing page | "Is it worth it?" | ROI case study + outcome quote |
| Trial signup | "Am I making the right choice?" | Peer testimonial + review score |
| In-app (upgrade modal) | "Should I pay?" | Quote from a user who upgraded |

### 5D. Third-Party Validation

- Maintain a G2/Capterra listing and display the star rating + review count inline on your site
- Pursue Product Hunt launches for initial social proof
- Collect and display GitHub stars if applicable
- Show Hacker News / Reddit upvotes on relevant content

**Expected impact:** ★★★★☆ (15–30% conversion lift across pages, up to 270% in targeted placements)

---

## 6. Build In Public Strategy

### Why It Works in 2026

The build-in-public pattern is now a proven distribution channel for developer tools. The X/Twitter algorithm rewards transparency because it drives replies (27x more distribution than likes) and threads (150x more distribution than single posts). AI-generated content has flooded timelines, making authentic founder voices the new moat.

**Proven examples:**
- **Pieter Levels:** ~$300K/mo across 5+ products, entirely through public X presence
- **Marc Lou:** ~$60K MRR, public dashboard screenshots drive launch-day revenue
- **GrowSurf:** $66 MRR → $34K MRR documented step by step
- **FeedbackPanda:** $55K MRR with zero ad spend via build-in-public

### Weekly Content Calendar

| Day | Content Type | Example |
|-----|-------------|---------|
| Monday | Metric update | "$4.2K MRR (+12% WoW). 847 new signups last week. Here's what drove it..." |
| Tuesday | Technical deep-dive | "How we serve OG images in <50ms at the edge (thread)" |
| Wednesday | Customer win | "A user just told us ForgeKit saved them 20 hours/month. Here's their setup..." |
| Thursday | Challenge/failure | "We had a 45-minute outage yesterday. Here's exactly what happened and how we fixed it." |
| Friday | Feature preview | "Working on PDF generation this weekend. Should we add custom fonts first or template support?" |

### Engagement Rules

1. **20–30 quality replies/day** on tweets from your target audience (not peers)
2. **Reply within 30 minutes** of popular posts to ride the distribution wave
3. **Hook with a number or moment:** "$0 → $4K MRR in 60 days" not "Excited to share our growth"
4. **Soft mention the product:** Name it once, link in a reply (not the main tweet)
5. **Share ranges, not exact financials:** "Crossed $10K MRR" not a P&L screenshot

### Attribution Tracking

- UTM all links from X: `?utm_source=twitter&utm_medium=social&utm_campaign=bip`
- Add "How did you hear about us?" field at signup
- Track X-sourced signups → activation → conversion separately
- Calculate X CAC: (hours/month × hourly rate) ÷ X-sourced customers/month

**Expected impact:** ★★★★☆ (Compounding awareness; a single viral thread can drive $5–30K in launch-day revenue)

---

## 7. Automated SEO Content Loops

### 7A. User-Generated Tool Pages (Programmatic SEO)

**The concept:** Every public ForgeKit project, template, or configuration creates a new indexed page on your domain. As users create and share, the site's content footprint grows organically.

**Examples of auto-generated pages:**
- `useforgekit.dev/templates/og-image/dark-gradient` - A user-created OG image template
- `useforgekit.dev/showcase/company-xyz` - A showcase page for a customer's implementation
- `useforgekit.dev/tools/og-image-generator` - An interactive tool page
- `useforgekit.dev/compare/forgekit-vs-cloudinary` - Auto-generated comparison pages

### 7B. The Programmatic SEO Pipeline

```
┌──────────┐    ┌──────────────┐    ┌────────────┐    ┌──────────┐    ┌──────────┐
│ Data      │───▶│ Template     │───▶│ Quality    │───▶│ Deploy   │───▶│ Measure  │
│ (entities)│    │ (Next.js SSR)│    │ Gates (CI) │    │ (Vercel) │    │ (GSC)    │
└──────────┘    └──────────────┘    └────────────┘    └──────────┘    └──────────┘
                                          │
                                    ┌─────┴─────┐
                                    │ Reject if: │
                                    │ • Thin     │
                                    │ • Duplicate│
                                    │ • No CTA   │
                                    └───────────┘
```

### 7C. Page Families to Build

| Page Family | Template | Target Keywords | Volume |
|-------------|----------|-----------------|--------|
| `/tools/{tool-slug}` | Interactive tool + explanation | "free og image generator", "screenshot api tool" | 20–50 pages |
| `/templates/{category}/{name}` | Template gallery + preview + use button | "og image template dark mode", "pdf invoice template" | 100–500 pages (grows with users) |
| `/compare/{competitor}` | Feature comparison matrix | "forgekit vs cloudinary", "forgekit vs puppeteer" | 10–20 pages |
| `/guides/{topic}` | Tutorial + code samples | "how to generate og images nextjs", "dynamic pdf generation api" | 30–50 pages |
| `/showcase/{company}` | Customer implementation story | "[company] og images", "[company] pdf generation" | Grows with customers |

### 7D. Quality Gates (Non-Negotiable)

Every programmatic page must pass before deployment:
1. **Data-to-text density ratio:** >40% unique, structured content (not filler prose)
2. **Internal link validation:** All links resolve, no orphan pages
3. **Metadata completeness:** Title, description, OG image, JSON-LD all populated
4. **CTA presence:** Every page has a clear next action (try the tool, view docs, sign up)
5. **No duplicate content:** Deduplicate slugs, titles, and descriptions across pages

### 7E. Feedback Loop

```
GSC Performance Data → Identify underperforming pages → Auto-enrich with AI content
→ Re-deploy → Measure again (monthly cycle)
```

**Expected impact:** ★★★★☆ (Slow to start, massive compounding - 10x organic traffic within 12 months if executed well)

---

## 8. API Docs as a Growth Channel

### The Insight

Documentation is your primary marketing channel for developer tools. Developers start their evaluation inside documentation, not on your marketing site. 40% lift in trial-to-paid conversion has been observed when docs include interactive playgrounds.

### 8A. Interactive "Try It" Playground

**Implementation:** Embed a live API playground directly in the docs where visitors can test endpoints without signing up.

```
┌─────────────────────────────────────────────────┐
│  POST /api/v1/og-image                          │
│                                                  │
│  {                                               │
│    "title": "My Blog Post",     ← editable       │
│    "description": "A great...", ← editable       │
│    "theme": "dark"              ← dropdown        │
│  }                                               │
│                                                  │
│  [▶ Try it]                                      │
│                                                  │
│  ┌─────────────────────────────────────────┐     │
│  │  200 OK  ·  247ms  ·  image/png        │     │
│  │  ┌───────────────────────────────┐      │     │
│  │  │    [Generated OG Image]       │      │     │
│  │  └───────────────────────────────┘      │     │
│  │                                         │     │
│  │  [📋 Copy curl] [🔗 Share result]       │     │
│  │  [📝 Get API Key - Free]               │     │
│  └─────────────────────────────────────────┘     │
└─────────────────────────────────────────────────┘
```

**Growth mechanics:**
1. **Zero-friction trial:** Visitors test the API with zero signup. They see real results immediately.
2. **Shareable results:** Every playground result gets a unique URL. Developers share these in Slack, GitHub issues, and Stack Overflow - each share is a backlink + brand exposure.
3. **Natural activation:** After testing, the CTA is "Get your own API key" - the visitor is already convinced.

### 8B. Docs-to-Signup Funnel

```
Docs page view → Playground interaction → Result generated
      ↓                    ↓                     ↓
  (Awareness)        (Consideration)        (Activation)
                           ↓                     ↓
                    Copy code snippet     Share result URL
                           ↓                     ↓
                    Sign up for key      Colleague sees result
                           ↓                     ↓
                      First API call       Signs up too
```

### 8C. Documentation SEO

Each API endpoint page should be individually indexable with:
- Descriptive title: "Generate OG Images - ForgeKit API"
- Structured data: JSON-LD with `APIReference` schema
- Code snippets in multiple languages (curl, Node, Python, Go)
- FAQ sections answering common integration questions
- Internal links to related endpoints and guides

### 8D. LLM/AI Agent Discoverability

In 2026, AI coding agents (Cursor, Copilot, Claude Code) are a primary way developers discover APIs. Optimize for this:

- Maintain a `llms.txt` file at root describing your API
- Ensure docs are clean, parseable HTML (not heavy JS rendering)
- Publish MCP server integration for direct AI agent usage
- Include complete code examples that AI agents can copy and adapt

### 8E. Metrics to Track

| Metric | Target | Tool |
|--------|--------|------|
| Docs page views before signup | Track funnel | Amplitude/PostHog |
| Quick-start completion rate | >30% | Custom events |
| Time to first API call | <5 minutes | Custom events |
| Playground usage rate | >20% of docs visitors | Custom events |
| Code snippet copy rate | Track per language | Custom events |
| Shared result URLs created | Growth metric | Custom events |

**Expected impact:** ★★★★★ (Docs are the #1 conversion surface for developer tools)

---

## 9. Implementation Priority Matrix

### Phase 1: Foundation (Weeks 1–4)

| Initiative | Effort | Impact | Priority |
|-----------|--------|--------|----------|
| "Powered by ForgeKit" badge on all free outputs | 2 days | ★★★★★ | **P0** |
| Interactive API playground in docs | 1 week | ★★★★★ | **P0** |
| Usage tracking + 75/90/100% threshold alerts | 3 days | ★★★★★ | **P0** |
| Welcome + activation email sequence (4 emails) | 3 days | ★★★★☆ | **P0** |
| Live usage counter on homepage | 1 day | ★★★☆☆ | **P1** |

### Phase 2: Growth Loops (Weeks 5–8)

| Initiative | Effort | Impact | Priority |
|-----------|--------|--------|----------|
| Referral program (credits for referrals) | 1 week | ★★★☆☆ | **P1** |
| Embeddable widgets with attribution | 1 week | ★★★★☆ | **P1** |
| Build-in-public content calendar (X/Twitter) | Ongoing | ★★★★☆ | **P1** |
| Shareable playground results (unique URLs) | 3 days | ★★★★☆ | **P1** |
| Customer testimonial collection + placement | 3 days | ★★★★☆ | **P1** |

### Phase 3: Content Engine (Weeks 9–16)

| Initiative | Effort | Impact | Priority |
|-----------|--------|--------|----------|
| Programmatic SEO: tool pages | 2 weeks | ★★★★☆ | **P2** |
| Programmatic SEO: template gallery | 2 weeks | ★★★★☆ | **P2** |
| Comparison pages (vs competitors) | 1 week | ★★★☆☆ | **P2** |
| API metadata in generated files (EXIF, PDF) | 2 days | ★★☆☆☆ | **P2** |
| Win-back email sequence | 2 days | ★★★☆☆ | **P2** |

### Phase 4: Scale (Ongoing)

| Initiative | Effort | Impact | Priority |
|-----------|--------|--------|----------|
| Expansion revenue emails (usage velocity) | 3 days | ★★★☆☆ | **P3** |
| GSC feedback loop for SEO pages | 1 week | ★★★★☆ | **P3** |
| G2/Capterra listing + review collection | Ongoing | ★★★☆☆ | **P3** |
| MCP server for AI agent integration | 1 week | ★★★★☆ | **P3** |
| LLMs.txt and AI-optimized docs | 2 days | ★★★☆☆ | **P3** |

---

## Key Metrics Dashboard

Track these metrics weekly to measure growth loop health:

| Metric | Formula | Target |
|--------|---------|--------|
| **Viral coefficient (k)** | (invites per user) × (invite conversion rate) | k > 0.5 |
| **Viral cycle time** | Time from signup to first converted referral | < 14 days |
| **Badge-to-signup rate** | Badge clicks → signups / badge impressions | > 0.1% |
| **Free-to-paid conversion** | Paid users / total free users (monthly) | > 3% |
| **Activation rate** | Users who make first API call / total signups | > 40% |
| **Usage-limit conversion** | Users who upgrade at limit / users who hit limit | > 8% |
| **Docs-to-signup rate** | Docs visitors who sign up / total docs visitors | > 5% |
| **Email open rate** | Behavioral emails opened / sent | > 40% |
| **Email click rate** | Behavioral emails clicked / opened | > 10% |
| **NRR (Net Revenue Retention)** | MRR from existing customers this month / last month | > 110% |

---

## Sources & References

- Tally "Powered By" badge case study - SaaS Strats Newsletter
- Webflow badge backlink data - FiguringOutWithAI
- Calendly viral loop analysis - NativeViralLoop
- Behavioral email conversion rates (3.8x) - Intercom SaaS engagement data
- Usage-limit conversion rates (8.2% vs 2.1%) - Totango freemium benchmarks
- Contextual prompt conversion (25–35% vs 2–5%) - PLG Handbook
- Social proof conversion impact (up to 270%) - ProveSource 2026 statistics
- Build-in-public founder revenue data - OnePC, Gallopeer, Postory
- Programmatic SEO pipeline design - Inference AI, GrowthHackerDev
- API documentation as growth channel - Strategic Nerds, Raze Growth

---

*Implementation status: [done](../done/) · [todo](../todo/growth-and-conversion.md) · Companion: [Programmatic SEO](./programmatic-seo-playbook.md)*
