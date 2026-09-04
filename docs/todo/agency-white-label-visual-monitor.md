# Agency White-Label Visual Monitor Cloud (Priority #3 / 10)

**Priority:** **#3 / 10** (new revenue portfolio, Sep 2026) — Top 3 build-first  

> **Status:** Research backlog (not active P0). Competitive + GTM research for a ForgeKit product: scheduled website screenshots, visual diffs, multi-client workspaces, branded PDF reports sold to web/marketing agencies.  
> **Researched:** 2026-09-04  
> **Target ARPU band:** $79–$199/mo agency seats  
> **Related:** ForgeKit already runs Browserless-backed screenshot/PDF APIs — this would productize a **scheduled, multi-tenant, white-label monitoring layer** on top.

---

## 1. Competitor pricing & features

### Positioning map

| Segment | Who | Primary job | Agency fit |
|---------|-----|-------------|------------|
| **Archive / evidence** | Stillio, PeekShot | Timestamped captures for compliance/IP | Medium — retainers want proof packs |
| **Change alerts (text+visual)** | Visualping, Distill.io | “Tell me when this page changed” | Low–medium — noisy for client sites |
| **Visual regression + WP care** | WebChange Detector | Before/after updates + scheduled diffs | **Highest overlap** |
| **Synthetic / multi-layer** | Visual Sentinel | Uptime + SSL + DNS + visual | High as care-plan backbone |
| **Checkout / revenue flows** | Tracefox | Replay purchase funnels | Nice-to-have later |
| **CI visual testing (devs)** | Chromatic, Percy, Applitools | PR snapshot review | Different buyer (eng) |
| **Competitive intel** | Panoramata | Competitor ads/email/landings | Adjacent, not substitute |
| **API / white-label infra** | GoScreenAPI | Screenshot + monitor API under your domain | Direct infra competitor |

---

### Tracefox — checkout testing + bonus site monitoring

- **Site:** [tracefox.co](https://tracefox.co/) · [Pricing](https://tracefox.co/pricing)
- **Job:** Record checkout once; replay on schedule in real Chrome; screenshots + video per step; pixel/cookie/consent monitoring as bonus.
- **Pricing (monthly):**
  | Plan | Price | Key limits |
  |------|-------|------------|
  | Free | $0 | 1 checkout, manual; 1 site monthly monitor; 7-day history |
  | Starter | $29 | ~80 runs/mo; weekly; PDF reports; 5 sites weekly |
  | Pro | $99 | ~300 runs/mo; daily; multi-viewport; Slack; **white-label PDF**; 15 sites daily; 60-day history |
  | Business | $249 | ~3,000 runs/mo; hourly; webhooks + API; 50 sites daily; 90-day history |
  | Agency/Enterprise | from **$499** | 100+ sites, multi-client workspace, SLA |
- **Takeaway:** White-label PDF + agency SKU already exist; checkout is a **premium add-on**, not MVP core. ForgeKit should not lead with checkout.

---

### Visual Sentinel — 6-layer synthetic monitoring

- **Site:** [visualsentinel.com](https://visualsentinel.com/) · [Pricing](https://visualsentinel.com/pricing) · [Visual monitoring](https://visualsentinel.com/visual-monitoring)
- **Job:** Uptime + performance + SSL + DNS + visual regression + content change in one monitor; pixel diffs with thresholds, exclude selectors, auth.
- **Pricing:**
  | Plan | Price | Monitors / visual notes |
  |------|-------|-------------------------|
  | Free | $0 | 3 monitors |
  | Solo | $6 | 1 monitor, visual included, 30-min min cadence |
  | Starter | $12 | 15 monitors; 5 visual; AI chat |
  | Business | $39 | 60 monitors; API; custom SMTP |
  | **Agency** | **$149** | **300 monitors; white-label; 50 seats; custom SMTP** |
- **Takeaway:** Closest **price/feature** peer to a $79–$199 agency SKU. White-label lands at Agency ($149). Visual is one layer among many — ForgeKit can win on **agency UX + branded PDF proof**, not on being cheaper than $12 Starter.

---

### Stillio — scheduled screenshot archive

- **Site:** [stillio.com/pricing](https://www.stillio.com/pricing)
- **Job:** Archive pages on a schedule; long retention; geo capture; sync to Drive/Dropbox/webhooks.
- **Pricing:** Snap Shot **$29** (5 pages) → Hot Shot **$79** (25) → Big Shot **$199** (100) → Top Shot from **$299** (unlimited, up to every 5 min). **36 months retention** on all plans. Concierge add-on from **$99/mo**. Overage on Top Shot: **$0.05/screenshot** after 6,000.
- **Takeaway:** Pure archive leader. Weak on “agency client workspace + branded monthly proof.” ForgeKit should include archive history but sell **monitoring + report**, not archive alone.

---

### Visualping — change detection + AI summaries

- **Site:** [visualping.io/pricing](https://visualping.io/pricing) · [AI](https://visualping.io/blog/visualping-ai) · [Pricing explained](https://visualping.io/blog/visualping-pricing-explained)
- **Job:** Visual / text / element modes; AI change summaries + “important” flags on all plans; Business = team workspaces + Slack/Teams.
- **Pricing (approximate; verify live table):** Free 150 checks / 5 pages; Personal ~**$14–$70**/mo (1K–10K checks); Business ~**$140–$350**/mo; Solutions from **$3,000/yr**.
- **Takeaway:** AI summaries are **table stakes for alerts**, not a defensible moat. Agencies care more about **client isolation + PDF** than consumer-grade pinging.

---

### PeekShot — credit-based capture + optional monitoring

- **Site:** [peekshot.com](https://peekshot.com/) · [Pricing](https://peekshot.com/pricing)
- **Pricing:** Basic **$29** / 2,500 credits; Advance **$79** / 12,000 + API/webhooks; Premium **$149** / 30,000 + cloud sync. PeekShot Pro monitoring add-on **+$9/mo** (included on Premium). 1-year retention.
- **Takeaway:** Credit model maps cleanly to ForgeKit’s existing credit economics. White-label/resale restricted without consent ([terms](https://peekshot.com/terms)) — gap ForgeKit can fill with **explicit agency white-label**.

---

### WebChange Detector (WCD) — WP agency visual QA

- **Site:** [webchangedetector.com](https://www.webchangedetector.com/) · [Pricing](https://www.webchangedetector.com/pricing/) · [White-label / subaccounts](https://www.webchangedetector.com/features/subaccounts-white-label/)
- **Job:** On-demand before/after updates, WP auto-update hooks, scheduled monitoring, AI noise filter (~95% claim), console log diffs, subaccounts, white-label plugin UI.
- **Pricing (pay-per-check, unlimited sites):** Free 10 checks → Micro **$9** / 300 → Solo **$17** / 1,000 → Team **$45** / 3,000 → Studio **$85** / 6,000 → Scale **$270** / 20,000. 14-day trial with 1,000 checks.
- **Agency proof quotes on site:** care-plan agencies explicitly **include visual change detection in maintenance packages**.
- **Takeaway:** **#1 direct competitor for ForgeKit agency thesis.** Differentiate with: non-WP-first UX, ForgeKit capture quality, branded PDF “proof of monitoring,” multi-tenant cloud (not WP-plugin-centric), optional API for hosters.

---

### Distill.io — selector-based change monitor

- **Site:** [distill.io](https://distill.io/) · [Pricing](https://distill.io/pricing/) · [Cloud vs local](https://distill.io/docs/web-monitor/cloud-local-monitors/)
- **Pricing:** Free (25 local / 5 cloud / 1,000 cloud checks); Starter **$15**; Professional **$35**; Flexi from **$80+** (usage overages). No visual pixel diff; local checks need device on.
- **Takeaway:** Consumer/power-user tool. Not agency white-label. Ignore for positioning except “we’re not Distill.”

---

### Panoramata — competitor marketing intelligence

- **Site:** [panoramata.co](https://www.panoramata.co/) · [Agencies](https://www.panoramata.co/use-cases/agencies) · [Pricing](https://www.panoramata.co/pricing) · [Website changes](https://www.panoramata.co/track/website-changes)
- **Pricing:** roughly **$99–$399**/mo (brand/competitor counts); white-label reports on demand.
- **Takeaway:** Different buyer job (competitive strategy). Homepage screenshot archives are a feature, not a care-plan product. Do not compete here.

---

### GoScreenAPI — white-label screenshot + visual monitor API

- **Site:** [goscreenapi.com](https://goscreenapi.com/) · [Pricing](https://goscreenapi.com/pricing) · [White-label guide](https://goscreenapi.com/blog/harness-the-power-of-goscreenapis-white-label-features)
- **Pricing:** Free 250 shots; Starter **$19** / 3k; Pro **$39** / 10k; Business **$79** / 50k + **whitelabel branding**; custom above. Overage **$0.003**/screenshot. Visual monitors scale 1 → 30 by plan.
- **Takeaway:** Infra competitor at **same $79 Business** band. ForgeKit advantage = **productized agency workspace + PDF**, not raw API (ForgeKit already has API). White-label custom domain is a Business+ feature to match.

---

### VRTs (Percy / Chromatic / Applitools) — CI visual testing

- **Chromatic:** [chromatic.com/pricing](https://www.chromatic.com/pricing) — Free 5k snapshots; Starter **$179**/mo / 35k; Pro **$399**/mo / 85k.
- **Percy:** [browserstack.com/percy](https://www.browserstack.com/percy) — Free 5k; paid usage/quote (third-party cites ~$199–$599 annual desktop/mobile bundles).
- **Applitools:** sales-quoted; third-party ~**$899–$969**/mo entry.
- **Takeaway:** Different ICP (engineering / CI). Steal UX patterns (baselines, approve/reject, masks) — do not sell into CI.

---

### Competitive summary for ForgeKit wedge

| Must beat | How |
|-----------|-----|
| WCD white-label subaccounts | Equal multi-client isolation + better non-WP + ForgeKit capture |
| Visual Sentinel Agency $149 | Equal white-label; stronger **branded PDF proof packs** and agency onboarding |
| Stillio $79–$199 archive | Add diffs + alerts + client workspaces Stillio lacks |
| GoScreenAPI $79 WL API | Product UI for agencies who will not build on API |
| Tracefox $99–$499 | Defer checkout; partner or phase-2 |

---

## 2. What agencies actually resell

### Care / maintenance retainers (the real packaging)

Agencies sell **predictable monthly care**, not “screenshot SaaS”:

| Source | Retainer band | What’s bundled |
|--------|---------------|----------------|
| [Redefine Web](https://redefineweb.com/services/monthly-website-maintenance-packages/) | **$199–$499**/mo (custom $999+) | Hosting, updates, backups, **uptime**, security, edit hours |
| [Vezert](https://vezert.com/website-maintenance) | **€500–€5,000**/mo | SLA, monitoring, backups, security, hours |
| [Smokyfish](https://smokyfish.com/website-care-plans/) | Custom care plans | Updates, security, backups, uptime, hour bank, **monthly report** |

**Resell economics:** Agency pays ForgeKit **$79–$199**, marks up as line item or absorbs into $199–$499 care plan. Tool COGS should stay **&lt;15–25%** of what they charge the client for “monitoring/care.”

### Proof-of-monitoring (why they buy)

Maintenance is **invisible when it works**. Agencies need artifacts clients can see:

- Monthly branded PDF / hosted report ([Pingvera template](https://pingvera.com/blog/monthly-website-maintenance-report.html), [Janitor](https://getjanitor.com/blog/website-maintenance-reports-what-to-include/))
- “Quiet month” framed as success: checks ran, incidents = 0, coverage OK
- Side-by-side diffs when something broke after a plugin update
- Shareable links for developers (WCD pattern)

WCD testimonials explicitly: agencies **include automatic visual change detection in maintenance packages** and communicate it as added value ([pricing page social proof](https://www.webchangedetector.com/pricing/)).

### Adjacent agency tooling stack

- Multi-site ops: [MainWP](https://mainwp.com/), ManageWP, [WP Umbrella](https://wp-umbrella.com/), InfiniteWP ([comparison](https://oddjar.com/wordpress-site-management-plugins-2026-comparison/))
- White-label reporting extensions already exist — ForgeKit should **integrate or export**, not replace MainWP
- Hosting white-label: [WP Engine Agency Partner](https://wpengine.com/blog/white-label-hosting/), Cloudways reseller

**ICP persona:** WordPress / marketing agency owner with **10–80 client sites**, already selling care plans, tired of manual homepage checks, needs client-safe branding.

---

## 3. MVP must-haves vs nice-to-haves

### Must-have MVP (ship or don’t launch)

| Feature | Why |
|---------|-----|
| Multi-tenant **workspaces** (agency → clients) | Isolation for competitive clients; WCD/Tracefox agency pattern |
| URL monitors: schedule (daily/weekly; hourly later), desktop + mobile viewport | Core job |
| Capture pipeline: full-page screenshot, wait-for-network/fonts, cookie-banner dismiss | Capture quality = trust |
| Baseline + **pixel/visual diff** + configurable % threshold | Alert signal |
| **Exclude/mask selectors** + animation freeze | Without this, false positives kill retention |
| Email alerts with before/after/diff thumbnails | Minimum notification |
| Branded **PDF monthly report** (logo, colors, “powered by” removable on paid) | Proof of monitoring / retainer justification |
| 30–90 day screenshot history | Audit trail |
| Soft usage metering (pages × frequency = checks) | Unit economics guardrail |
| Basic auth / cookie header for staging | Agency reality |

### Nice-to-have (phase 2 / paid add-ons)

| Feature | Notes |
|---------|-------|
| **AI change summaries** | Visualping includes on free; ship after noise filter is good — summarizer on bad diffs amplifies noise |
| Slack / Teams / Discord webhooks | Business expectation |
| WP plugin / MainWP / WP Umbrella hooks | Distribution, not core |
| On-demand before/after update workflow | WCD differentiator — high agency value |
| Console / JS error diff | WCD Team+ |
| **Checkout funnel monitoring** | Tracefox territory — defer |
| Competitor watch / price track | GoScreenAPI / Panoramata — defer |
| Public status pages | Visual Sentinel — optional |
| Custom domain white-label API | GoScreenAPI Business — hoster SKU |
| SMS alerts | Cost + spam |

### Explicit non-goals for v1

- Replacing Percy/Chromatic CI
- Competitive intel (Panoramata)
- Consumer “watch any page for deals” (Distill)

---

## 4. Technical architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────────┐
│ Agency UI   │────▶│ API (Next)   │────▶│ Job queue       │
│ + PDF gen   │     │ multi-tenant │     │ (cron / QStash) │
└─────────────┘     └──────────────┘     └────────┬────────┘
                                                  │
                       ┌──────────────────────────┼──────────────────────────┐
                       ▼                          ▼                          ▼
                ┌─────────────┐            ┌─────────────┐            ┌─────────────┐
                │ Browserless │            │ Diff worker │            │ Webhooks /  │
                │ screenshot  │───────────▶│ pixelmatch  │───────────▶│ email / PDF │
                └─────────────┘            │ + masks     │            └─────────────┘
                       │                   └─────────────┘
                       ▼
                ┌─────────────┐
                │ Object store│  R2/S3: baseline / current / diff
                │ + DB meta   │  Postgres: tenants, monitors, runs, alerts
                └─────────────┘
```

### Cron / scheduling

- Prefer **external scheduler** (Vercel Cron / QStash / Inngest) that enqueues due monitors; workers pull with concurrency caps.
- Per-monitor cadence: `interval`, `timezone`, `quiet_hours`, `next_run_at`.
- Stagger runs (hash monitor_id) to avoid thundering herd on Browserless concurrency.

### Capture

- Reuse ForgeKit Browserless path; prefer JPEG/WebP for storage; PNG for diffs if needed.
- Stabilize: disable animations/CSS transitions, hide caret, wait fonts, optional `mask` selectors ([Playwright/pixelmatch patterns](https://www.testmuai.com/learning-hub/playwright-visual-regression-testing/), [masking guidance](https://qaskills.sh/blog/visual-testing-dynamic-content-masking)).
- Cookie consent auto-accept (WCD/Stillio pattern).

### Diff algorithm

1. Resize to common dimensions  
2. Optional Gaussian blur / AA tolerance  
3. **pixelmatch** (or similar) with `threshold` (per-pixel) + `maxDiffPercent` (global)  
4. Write highlighted diff image  
5. Optional second pass: DOM/text hash to classify “noise vs content” (WCD AI claim; start heuristic before LLM)

### Storage

- Keys: `tenant/{clientId}/{monitorId}/{runId}/{baseline|current|diff}.{ext}`
- Prefer **Cloudflare R2** (no egress tax) over S3 for gallery traffic ([screenshot storage notes](https://allscreenshots.dev/blog/day-11-storage-strategy/); S3 Standard ~**$0.023/GB-mo** — [S3 pricing](https://aws.amazon.com/s3/pricing/))
- Lifecycle: hot 30–90d → infrequent → expire; signed URLs only

### Webhooks

- Events: `run.completed`, `change.detected`, `run.failed`, `report.ready`
- HMAC-signed payloads; retry with backoff; dead-letter
- PDF generation async on schedule (1st of month) or on-demand

### Multi-tenant

- Hierarchy: `Organization (agency)` → `Workspace/Client` → `Monitors` → `Runs`
- RBAC: agency admin, agency member, optional client viewer (read-only)
- Usage allocation: org check pool → per-client caps (WCD subaccount model)
- Hard isolation: no cross-client data in queries; row-level security in Supabase if used

---

## 5. Pricing hypotheses & unit economics

### Suggested ForgeKit agency SKUs ($79–$199 band)

| Plan | Price | Included (hypothesis) | Positioning |
|------|-------|----------------------|-------------|
| **Studio** | **$79**/mo | ~25 pages, daily desktop, 30-day retention, email alerts, agency logo on PDF, 3 client workspaces | Stillio Hot Shot / PeekShot Advance / GoScreenAPI Business anchor |
| **Agency** | **$149**/mo | ~100 pages, daily desktop+mobile, 90-day retention, white-label PDF (no ForgeKit mark), Slack webhook, 25 clients, subaccount caps | Match Visual Sentinel Agency / Stillio Big Shot |
| **Scale** | **$199**/mo | ~200 pages or ~6k checks/mo, hourly on select URLs, API + webhooks, custom report template | Stillio Big Shot ceiling without Top Shot complexity |
| Annual | −20% | Same | Industry norm |

Metering: **1 check = 1 URL × 1 viewport × 1 scheduled run**. Overage: **$0.02–$0.05/check** (Stillio $0.05; GoScreenAPI $0.003 is API-floor — agency product can price higher).

### Browserless cost model

Sources: [browserless.io/pricing](https://www.browserless.io/pricing) · [Unit consumption](https://docs.browserless.io/overview/unit-consumption)

| Fact | Value |
|------|-------|
| Unit | ≤30s browser time = **1 unit** |
| Prototyping | **$25**/mo annual → 20k units → **$0.00125**/unit included |
| Starter | **$140**/mo → 180k units → **~$0.00078**/unit |
| Scale | **$350**/mo → 500k units → **~$0.00070**/unit |
| Overage | ~**$0.0015–$0.002**/unit |
| Proxy | residential **6 units/MB**; datacenter **2 units/MB** |
| CAPTCHA | **10 units**/solve |

**Assumption:** typical full-page capture finishes in &lt;30s → **~1 unit/check** without residential proxy.

| Agency plan | Checks/mo (approx) | Browserless COGS @ $0.001/unit | Storage* | Gross margin @ list |
|-------------|--------------------|--------------------------------|----------|---------------------|
| $79 / 750 checks (25×30) | 750 | **~$0.75** | &lt;$1 | **&gt;95%** variable |
| $149 / 3,000 checks | 3,000 | **~$3** | ~$2–5 | **&gt;90%** |
| $199 / 6,000 checks | 6,000 | **~$6** | ~$5–10 | **&gt;90%** |

\*Full-page JPEG ~200–800KB; 3k images × 0.5MB ≈ 1.5GB hot storage; R2/S3 negligible vs subscription.

**Risk multipliers:** residential proxy, slow pages (2–3 units), retries, dual viewport (2×), video (Tracefox-like — avoid in MVP).

**Rule:** Cap included checks so Browserless + storage + email stay **&lt;$15 COGS** on $149 plan even at 2× retries → e.g. hard pause at plan limit (WCD/Tracefox pattern) rather than unlimited.

---

## 6. GTM

### Primary channels

| Channel | Tactic |
|---------|--------|
| **WP / agency communities** | Agency Mavericks (ex–WP Elevation), Digital Mavericks FB, The Admin Bar, WP BizDev, freelancing FB groups — lead with “care plan proof PDF,” not “screenshot API” |
| **Content SEO** | “White-label website monitoring for agencies,” “visual regression for WordPress maintenance,” “monthly maintenance report template” |
| **Integrations / affiliates** | MainWP extension listing, WP Umbrella partner, InfiniteWP add-on; hoster reseller pitch (Cloudways/WP Engine agency partners) |
| **Partner / white-label program** | 20–30% recurring affiliate; or wholesale “host embed” SKU at 40% off list with custom domain |
| **Comparison pages** | vs WCD, vs Stillio, vs Visualping (agency angle) |
| **Outbound** | Agencies advertising $199–$499 care plans; offer 14-day pilot on 5 client sites + co-branded first PDF |

### Messaging pillars

1. **Proof your retainer** — branded PDF every month even when nothing broke  
2. **Catch update damage** — visual diff after plugin/theme changes  
3. **Your brand, your clients** — workspaces, no competitor bleed, remove our logo  

### Anti-messaging

- Don’t lead with “AI” or “checkout monitoring”  
- Don’t position against Percy/Chromatic  
- Don’t undercut $12 Visual Sentinel Starter for freelancers — stay agency ARPU

---

## 7. 30 / 60 / 90 day plan

### Days 0–30 — Design partner MVP

**Build**
- [ ] Tenant model: org → client → monitors → runs  
- [ ] Scheduler + Browserless capture + R2 storage  
- [ ] pixelmatch diff + threshold + exclude selectors  
- [ ] Email alert with 3 images  
- [ ] One PDF template (agency logo upload)

**Accept**
- [ ] 3 design-partner agencies each with ≥5 client URLs on daily desktop  
- [ ] &lt;5% failed captures over 7 days  
- [ ] False-positive rate &lt;20% of runs after exclude-selector tuning (manual review sample n≥50)  
- [ ] Partners can download a branded PDF for one client  

### Days 31–60 — Agency packaging

**Build**
- [ ] Mobile viewport option  
- [ ] Slack webhook  
- [ ] Check metering + plan limits + pause-on-cap  
- [ ] Client viewer read-only link  
- [ ] Stripe $79 / $149 / $199  
- [ ] Onboarding checklist + sample report

**Accept**
- [ ] ≥5 paying or committed annual pilots  
- [ ] Median time-to-first-alert &lt;24h from signup  
- [ ] PDF generation &lt;60s for 10-page client  
- [ ] Documented COGS dashboard (units + storage)  

### Days 61–90 — Distribution & harden

**Build**
- [ ] Quiet hours + digest mode (reduce churn from noise)  
- [ ] Approve/dismiss change (baseline update)  
- [ ] MainWP or Zapier/webhook recipe docs  
- [ ] Affiliate / partner terms  
- [ ] Retention lifecycle policies  

**Accept**
- [ ] ≥15 agency accounts or ≥$1.5k MRR  
- [ ] Logo removal only on Agency+  
- [ ] Support playbook for false positives  
- [ ] Go/no-go: checkout module vs MainWP deep integration vs hoster white-label API  

---

## 8. Risks

| Risk | Why it hurts | Mitigation |
|------|--------------|------------|
| **False positives** | Carousels, ads, A/B, dates → alert fatigue → churn | Mandatory exclude selectors; animation freeze; digest mode; approve-as-baseline; delay AI until filters work |
| **Storage / bandwidth cost** | Full-page PNG history × clients | JPEG/WebP; R2; 30–90d default; lifecycle; signed URLs |
| **Browserless spikes** | Slow sites, retries, proxies | Concurrency caps; hard check limits; no residential proxy by default; timeout budgets |
| **Churn after quiet months** | Client asks “what am I paying for?” | Monthly PDF proof is the product; “all clear” is a feature |
| **Feature race with WCD** | WP-native auto-update hooks | Don’t win WP plugin war first; win PDF + multi-tenant cloud + ForgeKit reliability |
| **Scope creep (checkout, AI, CI)** | Dilutes agency wedge | Explicit non-goals; Tracefox/Visualping as partners not clones |
| **Legal / ToS of capture** | Scraping/auth pages | Agency owns URLs; TOS; no credential storage without encryption; staging Basic Auth only |
| **Support burden** | Agencies expect white-glove | Self-serve excludes + templates; Concierge as paid add-on (Stillio $99 model) later |

---

## Source index (URLs)

| Competitor / topic | URL |
|--------------------|-----|
| Tracefox | https://tracefox.co/ · https://tracefox.co/pricing |
| Visual Sentinel | https://visualsentinel.com/ · https://visualsentinel.com/pricing · https://visualsentinel.com/visual-monitoring |
| Stillio | https://www.stillio.com/pricing |
| Visualping | https://visualping.io/pricing · https://visualping.io/blog/visualping-ai |
| PeekShot | https://peekshot.com/ · https://peekshot.com/pricing |
| WebChange Detector | https://www.webchangedetector.com/ · https://www.webchangedetector.com/pricing/ · https://www.webchangedetector.com/features/subaccounts-white-label/ |
| Distill.io | https://distill.io/ · https://distill.io/pricing/ |
| Panoramata | https://www.panoramata.co/ · https://www.panoramata.co/use-cases/agencies · https://www.panoramata.co/pricing |
| GoScreenAPI | https://goscreenapi.com/ · https://goscreenapi.com/pricing |
| Chromatic | https://www.chromatic.com/pricing |
| Percy | https://www.browserstack.com/percy · https://percy.io/blog/visual-regression-testing-tools |
| Browserless | https://www.browserless.io/pricing · https://docs.browserless.io/overview/unit-consumption |
| Agency retainers | https://redefineweb.com/services/monthly-website-maintenance-packages/ · https://vezert.com/website-maintenance · https://smokyfish.com/website-care-plans/ |
| Maintenance reports | https://pingvera.com/blog/monthly-website-maintenance-report.html · https://getjanitor.com/blog/website-maintenance-reports-what-to-include/ |
| Diff / false positives | https://qaskills.sh/blog/visual-testing-dynamic-content-masking · https://www.testmuai.com/learning-hub/playwright-visual-regression-testing/ |
| Storage | https://allscreenshots.dev/blog/day-11-storage-strategy/ · https://aws.amazon.com/s3/pricing/ |

---

## Decision checklist (before building)

1. Confirm ICP = **care-plan agencies**, not CI teams or competitive intel buyers.  
2. Accept **WCD** as primary competitor; design partner interviews with 5 WP agencies.  
3. Price at **$79 / $149 / $199** with hard check caps; protect Browserless margin.  
4. Ship **PDF proof** in MVP; defer AI summaries and checkout.  
5. Revisit priority vs existing monetization P0/P1 tracks in [todo/README.md](./README.md).
