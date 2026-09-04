# Monetization — Visual Diff API (Priority #4 / 10)

**Priority:** **#4 / 10** (new revenue portfolio, Sep 2026)  
**Strategy:** Sell **API-metered baseline comparison** (capture optional) under the Percy ($199) and Chromatic ($179) paid floors — for indie/SMB and agent workflows that need diffs, not a full Storybook/review SaaS.  
**Related:** [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md) · [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) · [agent-eyes-pack.md](./agent-eyes-pack.md) · [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) · [monetization-benchmark-data.md](./monetization-benchmark-data.md) · ForgeKit screenshot (~$0.002/credit) + PDF stack

> **Honesty rule (non-negotiable):** Do **not** position this as “Chromatic for less” or “Percy killer.” Those products win on review UX, Storybook-native workflows, TurboSnap, and org process. ForgeKit wins only where the job is **diff-as-a-service**: pay per comparison, optional capture, no $179–$199 seatless floor, agent/x402-native. **Argos already undercuts Percy/Chromatic on hosted CI** — treat Argos as the real price peer, not Percy.

**Research date:** 2026-09-04. Prices change; cite published floors, not sales quotes.

---

## The bet

ForgeKit already sells **pixels** (screenshot API at **1 credit ≈ $0.002** PAYG; PDF at 2.5 credits). Teams that outgrow Playwright’s free `toHaveScreenshot` and hit Chromatic/Percy paid floors often need only three things:

1. Stable **baseline storage** (named project + branch + snapshot key)
2. Deterministic **pixel / structural diff** with threshold + ignore regions
3. Machine-readable **pass/fail + artifact URLs** for CI and agents

They do **not** always need: hosted Storybook publish, multi-browser cloud render farms, collaborative review dashboards, TurboSnap dependency graphs, or Visual AI that ignores “noise.”

**Product:** `POST /api/v1/visual-diff` (+ baseline CRUD) that:

- Accepts **two images** (upload or prior ForgeKit capture IDs), **or**
- Captures URL(s) via existing screenshot pipeline, then diffs against a stored baseline
- Returns `{ status, mismatchPercent, diffImageUrl, baselineId, meta }` billed in credits / x402

**Target framing:** `$0.003–$0.01 per comparison` (or bundled capture+diff), not `$179+/mo` before useful volume. Sell **comparisons**, not seats or opaque “snapshot bundles.”

**ICP (in order):**

1. Indie / SMB CI that refuses Chromatic Starter ($179) or Percy Desktop ($199 annual)
2. Agents / MCP / x402 callers that assert “UI unchanged” without a human review UI
3. Lost Pixel migrants (product sunset Apr 2026) who want a simple API, not another design-system suite
4. Agencies / monitors that already buy ForgeKit screenshots and want change detection without WebChange Detector / Visualping product UX (see [agency white-label plan](./agency-white-label-visual-monitor.md) — different SKU, shared diff engine)

**Anti-ICP:** Mid/large frontend orgs whose primary workflow is Storybook + Chromatic UI Review. Do not burn GTM there.

---

## Why this wins

| Factor | Signal |
|--------|--------|
| **Price-floor wedge is real** | Chromatic Starter **$179/mo** (35k billed snapshots); Percy Desktop **$199/mo billed annually** (10k screenshots). Many indie teams need 2k–15k diffs/mo and hate the jump from free 5k. |
| **Unit economics already owned** | ForgeKit capture COGS sits behind Browserless; PAYG is **$0.002/credit**. Percy overage alone is **$0.036**/screenshot (~18×). Chromatic overage **$0.008** (~4×). Room to price capture+diff profitably *and* still under SaaS floors. |
| **Job-to-be-done mismatch** | Percy/Chromatic sell **team process** (review, branch baselines, Storybook hosting). A large slice of demand is **assertion plumbing** (“fail the PR if pixels moved >0.1%”). API-first fits that slice. |
| **Lost Pixel vacuum** | Lost Pixel sunsetting ([announcement](https://www.lost-pixel.com/blog/lost-pixel-team-is-joining-figma), 2026-04-22) creates migration search intent. Argos is marketing hard for it — ForgeKit can take the **API / agent / pay-per-use** refugees, not the full review-UI cohort. |
| **Stack leverage** | Screenshot + PDF + MCP + x402 + credits already shipped. Diff is an incremental endpoint, not a new company. |
| **Cross-sell** | Diff baselines → scheduled monitors (agency SKU) → attested packs (before/after evidence) → Eyes Pack visual assert. One engine, multiple SKUs. |
| **What is *not* a win (be honest)** | Argos Pro is **$100/mo / 35k** with PR review. Happo starts **$149/mo / 50k**. Playwright native screenshots are **$0**. Free OSS (BackstopJS, etc.) still works. ForgeKit does **not** win on “cheapest hosted CI with pretty diffs” against Argos — win on **metered API + existing ForgeKit rails + no monthly floor**. |

---

## Competitor matrix

Sources retrieved 2026-09-04. Prefer vendor pricing pages over secondary blogs when they conflict.

### Summary

| Vendor | Public floor (paid) | Free tier | Overage / unit | Diff approach | Review UI | API-first | Storybook / CI | Honest ForgeKit posture |
|--------|---------------------|-----------|----------------|---------------|-----------|-----------|----------------|-------------------------|
| **Percy** (BrowserStack) | **$199/mo** annual Desktop (10k screenshots) | 5,000 screenshots/mo | Desktop **$0.036**/extra; Desktop+Mobile **$0.048** | CV / ML visual engine + sensitivity | Strong (approve/reject, branch baselines) | SDK-in-tests; not “upload two PNGs” | Excellent cross-browser via BrowserStack | **Undercut floor**; do not match render-farm or review depth |
| **Chromatic** | **$179/mo** Starter (35k billed snapshots) | 5,000 billed (~25k TurboSnaps) | **$0.008**/extra billed snapshot | Pixel + TurboSnap / SteadySnap | Best-in-class for Storybook UI Review | CLI/SDK; Storybook-centric | **Owns** Storybook; Playwright/Cypress/Vitest too | **Avoid head-on**; steal “I only need API assert” |
| **Applitools** | Opaque; Starter listed ~**$667/mo** annual on platform page; enterprise custom | ~50 Test Units/mo (Eyes) | Test Units (pages / active tests) | **Visual AI** (ignore noise, Ultrafast Grid) | Strong enterprise review | Broad SDKs (Selenium, Playwright, Cypress, Appium…) | Enterprise QA standard | **Do not compete** on Visual AI / Ultrafast Grid |
| **Argos** | **$100/mo** Pro (35k screenshots) | 5,000 Hobby | **$0.004**; Storybook **$0.0015** | Pixel + ARIA snapshot | Strong PR review, flaky detection | CLI + REST; agent-ready messaging | Playwright / Storybook / GitHub-GitLab | **Primary peer.** Beat on no floor + ForgeKit capture bundle + x402; lose on polished PR UX |
| **Lost Pixel** | n/a (sunset) | Was OSS + hosted | n/a | Pixel | Was hosted platform | CLI | Playwright / Storybook / Ladle | **Migration GTM only** — do not build on LP |
| **Happo** | **$149/mo** (50k snapshots, Chrome+FF) | 5,000 Chrome | **$0.006** | Cross-browser cloud screenshots | Side-by-side reports | Happo API + Storybook/Playwright/Cypress | Strong cross-browser matrix | Similar floor to Chromatic; ForgeKit skips multi-browser MVP |
| **Playwright native** | **$0** | Unlimited | $0 | Pixel (`toHaveScreenshot`) | Local HTML report | Test runner native | First-class in Playwright | **Default for many;** ForgeKit wins when they need hosted baselines, agents, or multi-repo without git-lfs baselines |

### Percy (BrowserStack)

- **Sites:** [browserstack.com/percy](https://www.browserstack.com/percy) · [Pricing](https://www.browserstack.com/pricing?product=percy) · [Plans & billing docs](https://www.browserstack.com/docs/percy/overview/plans-and-billing/pages) · [Feature comparison blog](https://percy.io/blog/visual-regression-testing-tools)
- **Published plans (annual billing on cards):**
  | Plan | Price | Included | Notes |
  |------|-------|----------|-------|
  | Free | $0 | 5,000 screenshots/mo | Unlimited users/projects; limited history |
  | Desktop | **$199/mo** | 10,000 screenshots/mo | Overage **$0.036**/screenshot |
  | Desktop & Mobile | **$599/mo** | 25,000 screenshots/mo | Overage **$0.048**/screenshot |
  | Enterprise | Custom | Custom volume | SSO, SLA, success mgmt |
- **Features:** Snapshot SDK → Percy renders across browsers/widths; responsive widths multiply screenshot count; approve/reject; Visual Review Agent; Percy Visual Engine (CV/ML); 1-year build history on paid.
- **Billing gotcha:** One “snapshot” in UI can equal many **screenshots** (browser × width). Teams blow Free faster than they expect.
- **Strengths:** BrowserStack distribution, real-device path on higher tiers, mature review, brand trust.
- **Weaknesses for indie:** Hard $199 floor; expensive overage; BrowserStack packaging friction; overkill if you already capture screenshots yourself.
- **ForgeKit gap exploit:** Customer brings or buys ForgeKit PNGs → we only bill diff (+ optional capture). No forced multi-browser multiply.

### Chromatic

- **Sites:** [chromatic.com/pricing](https://www.chromatic.com/pricing) · [Billing docs](https://www.chromatic.com/docs/billing/) · [TurboSnap](https://www.chromatic.com/blog/turbosnap-beta/) · [Aug 2026 changelog](https://www.chromatic.com/blog/chromatic-changelog-august-2026/)
- **Published plans:**
  | Plan | Price | Billed snapshots | Notes |
  |------|-------|------------------|-------|
  | Free | $0 | 5,000 (~25k TurboSnaps) | Chrome only |
  | Starter | **$179/mo** | 35,000 (~175k TurboSnaps) | Safari/Firefox/Edge; overage **$0.008** |
  | Pro | **$399/mo** | 85,000 (~425k TurboSnaps) | Custom domain |
  | Enterprise | Custom | Unlimited | SSO, SLA, retention, a11y unlimited |
- **Features:** Storybook-native visual + interaction + publish; UI Review; TurboSnap (unchanged stories copy at fractional bill; UI-untouched builds can be **free** as of Aug 2026); Playwright/Cypress/Vitest paths; Figma plugin; a11y on higher tiers.
- **Strengths:** Best product for component libraries; Storybook maintainers’ company; usage optimization (TurboSnap) is a real moat.
- **Weaknesses for our wedge:** Expensive if TurboSnap doesn’t apply (full-page marketing sites, non-Storybook apps); process-heavy; not agent-payable.
- **ForgeKit gap exploit:** Full-page / API / agent asserts outside Storybook. Do not claim Storybook parity.

### Applitools

- **Sites:** [applitools.com](https://applitools.com/) · [Platform pricing](https://applitools.com/platform-pricing/)
- **Pricing reality:** Not a clean self-serve grid for most buyers. Public platform page (2026) shows a **Starter** card around **$667/mo paid annually** (order of 100k component checkpoints **or** ~1k page checkpoints — verify at quote time). Free tier ~**50 Test Units**/mo. Growth/Enterprise = sales. Community estimates for mid-market often **$500–$1,500+/mo**.
- **Features:** Visual AI (ignore anti-aliasing, ads, dynamic dates); Ultrafast Grid; Eyes + Autonomous (AI-authored flows); 30+ SDKs; accessibility; strong false-positive reduction.
- **Strengths:** Best Visual AI; enterprise QA budgets; framework breadth.
- **Weaknesses:** Opaque pricing, annual contracts, overkill for indie pixel thresholds; free tier too small for CI.
- **ForgeKit posture:** Explicit non-goal to match Visual AI. If customers need “ignore carousel noise,” send them to Applitools — or later offer optional LLM classify as a **paid add-on**, not MVP core.

### Argos

- **Sites:** [argos-ci.com/pricing](https://argos-ci.com/pricing) · [Lost Pixel alternatives](https://argos-ci.com/blog/lost-pixel-alternatives)
- **Published plans:**
  | Plan | Price | Included | Overage |
  |------|-------|----------|---------|
  | Hobby | $0 | 5,000 screenshots/mo | Cap / wait |
  | Pro | **$100/mo** | 35,000 | **$0.004**; Storybook **$0.0015** |
  | Enterprise | Custom | Custom | SSO, SLA |
- **Add-ons:** GitHub SSO $50/mo; SAML $200/mo.
- **Features:** PR status checks; collaborative review; flaky detection; Playwright/Storybook/Cypress/etc.; open-source core; “agent-ready CLI & REST API” on Hobby marketing; media sharing.
- **Strengths:** **Clearest undercut of Percy/Chromatic** with a real review product. Active Lost Pixel migration narrative. Transparent unit price.
- **Weaknesses:** Still a **$100/mo floor** for Pro team features; capture is usually **customer-side** (you run Playwright); less bundled with a general screenshot/PDF API business.
- **ForgeKit posture:** Closest competitor. Differentiation must be concrete:
  - No monthly floor (credits / x402 only)
  - Optional server-side capture (URL → baseline → diff) in one vendor
  - Bundle with PDF / ship-verify / Eyes
  - Accept that Argos wins many “GitHub PR visual review” bake-offs

### Lost Pixel (sunset)

- **Sites:** [Announcement](https://www.lost-pixel.com/blog/lost-pixel-team-is-joining-figma) · [GitHub](https://github.com/lost-pixel/lost-pixel) (read-only)
- **Status:** Team joining Figma; product sunsetting as of **2026-04-22**. Hosted platform winding down; OSS unmaintained. **Do not adopt.**
- **Opportunity:** Content + migration guides (“Lost Pixel → ForgeKit Visual Diff API”) targeting teams that want pay-per-use API, not Argos/Chromatic full suite.
- **Risk:** Argos, Frontguard, and Playwright-native already own most of this narrative. Move fast on SEO/GEO pages or skip.

### Happo

- **Sites:** [happo.io/pricing](https://happo.io/pricing) · [happo.io](https://happo.io/)
- **Published plans:**
  | Plan | Price | Snapshots | Browsers |
  |------|-------|-----------|----------|
  | Free | $0 | 5,000 | Chrome |
  | Starter | **$149/mo** | 50,000 | Chrome + Firefox |
  | Growth | **$399/mo** | 150,000 | + Safari |
  | Pro | **$749/mo** | 300,000 | + iOS Safari + Edge |
  | Enterprise | Custom | 1M+ | All + SSO/SLA |
- **Overage:** **$0.006**/snapshot. Unlimited users on all plans. A11y testing included (unusual — competitors often gate a11y).
- **Strengths:** Cross-browser cloud capture; founder-led; Storybook/Playwright/Cypress; native app upload path.
- **Weaknesses:** Same SaaS floor class as Chromatic Starter; multi-browser is the product — expensive if you only need Chrome.
- **ForgeKit posture:** Skip multi-browser MVP; partner narrative “bring Happo/Playwright shots, store/diff on ForgeKit” is optional later.

### Adjacent (not primary, still price anchors)

| Tool | Note | URL |
|------|------|-----|
| Playwright `toHaveScreenshot` | Free default; git-stored baselines; local report | [Playwright screenshots](https://playwright.dev/docs/test-screenshots) |
| BackstopJS | Free self-host; maintenance slow | [garris/BackstopJS](https://github.com/garris/BackstopJS) |
| GoScreenAPI | Screenshot API + visual monitor; overage ~$0.003 | [goscreenapi.com](https://goscreenapi.com/) |
| Visualping / Distill / WebChange Detector | Change alerts for marketers/agencies — different buyer | see [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) |

### Effective $/comparison at indie volume

Rough math for **10,000 Chrome comparisons/mo** (no multi-browser multiply):

| Path | Est. monthly cost | Notes |
|------|-------------------|-------|
| Percy Desktop | **$199** (plan) or more if over 10k | Plan includes 10k; overage brutal |
| Chromatic Starter | **$179** | Includes 35k — “forced upsell” if you only need 10k |
| Argos Pro | **$100** | Includes 35k — best hosted value |
| Happo Starter | **$149** | Includes 50k |
| Playwright native | **$0** + eng time | No hosted baseline API |
| ForgeKit target | **~$30–80** at $0.003–$0.008/diff (+ capture if needed) | Wins on **no floor**; loses if customer wants free PR review UI |

---

## Product architecture

```
┌─────────────────────────────────────────────────────────────┐
│  Clients: CI script · MCP · x402 agent · REST dashboard     │
└────────────────────────────┬────────────────────────────────┘
                             │
         ┌───────────────────▼───────────────────┐
         │  Visual Diff API (auth: key / x402)   │
         │  - baselines CRUD                     │
         │  - compare / capture-and-compare      │
         │  - webhooks (optional P1)             │
         └───────────┬─────────────┬─────────────┘
                     │             │
         ┌───────────▼───┐   ┌─────▼──────────────┐
         │ Diff engine   │   │ Existing capture   │
         │ pixelmatch /  │   │ Browserless shot   │
         │ Odiff / sharp │   │ + PDF (optional)   │
         │ ignore masks  │   └────────────────────┘
         └───────┬───────┘
                 │
         ┌───────▼────────────────────────────────┐
         │ Object storage (baselines, diffs, raw) │
         │ Postgres: projects, keys, retention    │
         │ Credits ledger + x402 prices           │
         └────────────────────────────────────────┘
```

### Components

| Layer | Responsibility | Notes |
|-------|----------------|-------|
| **Baseline store** | `projectId + name + branch? + viewport` → immutable image + metadata | Soft-delete; retention tiers |
| **Diff engine** | Pixel diff → % mismatch, bounding boxes, diff PNG | Start with battle-tested lib (e.g. pixelmatch / odiff); threshold + antialiasing option |
| **Ignore regions** | Rects or CSS selectors (selectors require capture path) | MVP: rects only |
| **Capture adapter** | Reuse ForgeKit screenshot job → feed baseline/compare | Same SSRF rules as today |
| **Billing** | New `OperationType` weights in [`src/lib/pricing.ts`](../../src/lib/pricing.ts) | e.g. `visualDiff: 1.5`, `visualDiffCapture: 2.5` |
| **Artifacts** | Signed URLs for baseline / candidate / diff | TTL aligned with retention SKU |
| **CI helpers** | Tiny `@forgekit/visual-diff` or curl examples | Not a full Chromatic CLI clone |

### Consistency rules (product integrity)

- Same viewport, deviceScaleFactor, and wait strategy for capture-and-compare or diffs are noise.
- Document **flake policy**: animations, fonts, ads — customer responsibility in MVP (mask or disable); do not pretend Visual AI.
- Baseline updates are **explicit API calls** (approve), never silent overwrite on fail.

---

## API shape

Illustrative; refine in OpenAPI when building.

### Create / update baseline

```http
PUT /api/v1/visual-baselines/{project}/{name}
Authorization: Bearer <key>
Content-Type: multipart/form-data

file: <png>
# or
{ "captureId": "shot_...", "branch": "main", "viewport": {"width":1280,"height":720} }
```

Response:

```json
{
  "baselineId": "bl_...",
  "project": "acme",
  "name": "home-hero",
  "branch": "main",
  "sha256": "...",
  "width": 1280,
  "height": 720,
  "createdAt": "2026-09-04T16:00:00Z"
}
```

### Compare (BYO images)

```http
POST /api/v1/visual-diff
Content-Type: application/json

{
  "baselineId": "bl_...",
  "candidate": { "url": "https://..." } | { "captureId": "..." } | { "base64": "..." },
  "threshold": 0.1,
  "includeAA": true,
  "ignore": [{ "x": 0, "y": 0, "width": 100, "height": 40 }]
}
```

Response:

```json
{
  "status": "failed",
  "mismatchPercent": 1.82,
  "diffPixels": 4201,
  "threshold": 0.1,
  "baselineUrl": "https://...",
  "candidateUrl": "https://...",
  "diffUrl": "https://...",
  "creditsCharged": 1.5,
  "baselineId": "bl_..."
}
```

`status`: `passed` | `failed` | `error`. HTTP **200** with `failed` for assertion use (CI parses body); optional `?failHttp=true` → 422 on mismatch.

### Capture-and-compare (one shot)

```http
POST /api/v1/visual-diff/capture
{
  "baselineId": "bl_...",
  "url": "https://example.com",
  "viewport": { "width": 1280, "height": 720 },
  "waitFor": "networkidle",
  "threshold": 0.1
}
```

Bills screenshot weight + diff weight (or a single bundled weight).

### List / approve

```http
GET  /api/v1/visual-baselines?project=acme
POST /api/v1/visual-baselines/{baselineId}/promote
{ "from": "candidate_capture_id" }
```

### MCP / x402

- Tools: `forgekit_visual_diff`, `forgekit_visual_baseline_upsert`, `forgekit_visual_diff_capture`
- Register prices in `src/lib/x402/prices.ts` and Bazaar schemas
- Agent Eyes Pack can call the same assert path ([agent-eyes-pack.md](./agent-eyes-pack.md))

### Non-API surfaces (later)

- Minimal web “diff viewer” (two panes + heatmap) — P2; enough for humans debugging, not Chromatic UI Review
- GitHub Action wrapper — P2
- Storybook addon — **non-goal** (Chromatic territory)

---

## Revenue model

| Stream | Mechanism | Y1 conservative | Y1 optimistic | Passive quality |
|--------|-----------|-----------------|---------------|----------------|
| Credits PAYG | `visualDiff` / `visualDiffCapture` weights on existing packs | $200–1.5K/mo | $3–10K/mo | ★★★★ |
| x402 per-call | Agent discovery trials | $20–200/mo | $500–2K/mo | ★★★★ (optionality) |
| Retention SKU | Keep baselines 30/90/365d | Low | Medium | ★★★ |
| Bundle with monitor/agency | Diff engine inside white-label monitor | See agency doc | Shared COGS | ★★★ |
| Migration content → signup | Lost Pixel / “Percy alternative” pSEO | Indirect | Compounding | ★★ |

### Suggested credit weights (starting point)

| Operation | Credits | ≈ USD @ $0.002 | Rationale |
|-----------|---------|----------------|-----------|
| `visualDiff` (BYO images) | 1.5 | $0.003 | Pure compute + storage write |
| `visualDiffCapture` | 2.5–3.0 | $0.005–0.006 | Screenshot 1.0 + diff + margin |
| Baseline storage soft quota | Free up to N/project; then retention pack | — | Avoid surprise; publish limits |
| Promote / approve | 0 or 0.25 | — | Cheap write |

**Pack economics check:** Chromatic overage $0.008 and Argos $0.004 set the ceiling. Stay **at or below Argos unit** on BYO diff while remaining ≥2× COGS.

**Do not** invent a $179/mo “Visual Pro” seat SKU in MVP — that collapses the wedge back into their pricing game. Optional later: volume commit discounts (e.g. $49/mo for 25k diffs) as **usage commit**, not review SaaS.

---

## Existing assets

- [x] Screenshot API (Browserless) — 1 credit / ~$0.002 PAYG ([`src/lib/pricing.ts`](../../src/lib/pricing.ts))
- [x] PDF generation (2.5 credits) — report attachment path for agency SKU
- [x] Credit packs + Stripe prepaid ([prepaid-billing-payg.md](../done/prepaid-billing-payg.md))
- [x] MCP + x402 dual-rail payment patterns
- [x] SSRF hardening, job polling patterns, object storage for captures
- [x] `packages/screenshot-benchmark` — can grow pixel-diff metrics (feeds [benchmark data](./monetization-benchmark-data.md))
- [x] Related research: [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md), [agent-eyes-pack.md](./agent-eyes-pack.md)
- [ ] Visual baseline schema / tables — **not built**
- [ ] Diff endpoint / MCP tools — **not built**
- [ ] Diff viewer UI — **not built**
- [ ] GitHub Action — **not built**

---

## MVP vs non-goals

### MVP (ship)

- [ ] Baseline upsert + list + delete (per API key / project)
- [ ] `POST /api/v1/visual-diff` BYO image or `captureId`
- [ ] `POST /api/v1/visual-diff/capture` URL → shot → diff
- [ ] Threshold, includeAA, rectangle ignore regions
- [ ] Diff PNG + mismatch % + pass/fail JSON
- [ ] Credit + x402 billing wired
- [ ] OpenAPI + `llms.txt` + MCP tools
- [ ] Docs: curl, Playwright upload example, GitHub Actions curl example
- [ ] Retention: 30-day baselines on free/paid default; publish hard limits

### Explicit non-goals (MVP)

- Storybook publish / UI Review clone
- Multi-browser cloud render farm (Safari/Firefox matrix)
- Visual AI / “ignore dynamic content” ML (Applitools territory)
- TurboSnap-like dependency graph analysis
- Full collaborative review comments / design approvals
- Mobile native app farms
- Guaranteed flake-free “set and forget” marketing claims
- Replacing Argos for teams whose primary need is GitHub PR review UX

### P2 / later

- Webhook on mismatch
- CSS selector ignores (capture path)
- Branch baseline inheritance (`main` ← PR)
- Minimal HTML diff viewer
- LLM “classify: intentional vs regression” add-on (BYOK or metered)
- Shared engine for agency scheduled monitors
- Heatmap PDF attached via existing PDF API

---

## 30 / 60 / 90 day plan

### Days 0–30 — Engine + metered API

- [ ] Choose diff library; spike flake on 20 real marketing pages
- [ ] Schema: `visual_projects`, `visual_baselines`, `visual_runs` (+ storage keys)
- [ ] Implement BYO `visual-diff` + baseline CRUD
- [ ] Wire `CREDIT_WEIGHTS` + x402 prices + OpenAPI
- [ ] Internal dogfood: ForgeKit marketing pages in CI (eat own cooking)
- [ ] Docs page `/docs/visual-diff` + comparison pSEO outline (“Percy alternative API”, “Chromatic without Storybook”)
- [ ] **Gate:** 3 design partners (indie CI or agent builders) committed to try

**Exit criteria:** Paying or credit-using design partner runs ≥500 diffs; p95 latency acceptable; no silent baseline corruption.

### Days 31–60 — Capture path + distribution

- [ ] `visual-diff/capture` using existing screenshot pipeline
- [ ] MCP tools + Bazaar schema entries
- [ ] GitHub Action (thin) + Playwright example repo
- [ ] Lost Pixel migration guide (honest: “API assert path”; link Argos for PR review)
- [ ] Retention limits + soft upgrade CTA
- [ ] Basic signed-URL diff viewer (read-only)

**Exit criteria:** ≥2 public example repos; MCP tool live; first $100 organic/credit revenue attributable to visual-diff (or clear kill signal).

### Days 61–90 — Productize or kill

- [ ] Branch baseline inheritance **or** webhook — pick one based on partner feedback
- [ ] pSEO/GEO pages live; Otterly prompts for “API visual regression”
- [ ] Decide: merge engine into agency monitor SKU vs keep API-only
- [ ] Scorecard vs kill criteria (below)
- [ ] If green: optional volume commit SKU; if yellow: maintenance mode; if red: archive endpoint, keep lib for internal/agency

---

## GTM

### Positioning one-liner

> **Visual regression as an API.** Baseline in, candidate in, pass/fail + diff out — metered like ForgeKit screenshots, without a $179–$199/mo floor.

### Channels

| Channel | Play |
|---------|------|
| **Existing customers** | In-app + docs CTA from screenshot docs: “Add baseline comparison” |
| **pSEO / GEO** | `/compare/forgekit-vs-percy`, vs Chromatic, vs Argos — honest matrices; own “API-only” column |
| **Lost Pixel migrants** | Guide + Reddit/HN comment hygiene; do not trash Argos |
| **Agent / x402** | List `visual_diff` on Bazaar; Eyes Pack “assert” recipe |
| **Playwright users** | “Hosted baselines without committing PNGs to git” |
| **Agency path** | Diff engine as shared tech with [white-label monitor](./agency-white-label-visual-monitor.md) — separate GTM |

### Messaging do / don’t

| Do | Don’t |
|----|-------|
| Metered, API-first, under SaaS floors | “Chromatic alternative” as primary headline |
| BYO screenshots or capture | Claim Visual AI / zero false positives |
| Honest Argos comparison | Pretend we have better PR review |
| Lost Pixel migration for API users | Promise Storybook publish |

### First design-partner personas

1. Solo Next.js indie with Playwright, hates git-lfs baselines  
2. Tiny agency running weekly client homepage shots (bridge to monitor SKU)  
3. Agent builder needing “did the UI change?” tool over x402  
4. OSS maintainer on Chromatic Free, about to hit 5k, refuses $179  
5. Ex-Lost Pixel user with custom CLI upload flow  

---

## Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| **Argos already owns cheap hosted CI** | High | Don’t fight PR review; win metered API + capture bundle + no floor |
| **Playwright free is “good enough”** | High | Sell hosted baselines, multi-repo, agents, no git binary bloat |
| **Flaky diffs destroy trust** | High | Docs on animations/fonts; ignore rects; dogfood; optional retry |
| **Storage cost creep** | Medium | Retention caps; lifecycle delete; charge retention SKU |
| **Percy/Chromatic free tiers absorb indie** | Medium | Target teams past 5k or needing API-only; content for “after free” |
| **Scope creep into Storybook SaaS** | High | Non-goals list; kill any UI Review clone proposal in MVP |
| **COGS if everyone uses capture-and-compare** | Medium | Price capture path higher; cache identical URL+viewport short TTL carefully |
| **Lost Pixel SEO contested** | Low–Med | Ship guide early or skip; don’t bet plan solely on migration |
| **Legal/ToS on storing customer UI** | Medium | Same retention/privacy posture as screenshots; DPA path for paid |

---

## Acceptance criteria

Ship is “done” for portfolio #4 when **all** of the following hold:

1. **API:** Authenticated `visual-diff` + baseline CRUD in prod OpenAPI; MCP tool registered.  
2. **Correctness:** Dogfood suite of ≥20 pages; documented flake rate; threshold behavior matches docs.  
3. **Billing:** Credits debit correctly; x402 price published; no free unlimited baseline storage loophole.  
4. **Docs:** Curl + Playwright + CI examples; competitor page with **accurate** Percy $199 / Chromatic $179 / Argos $100 figures.  
5. **Design partners:** ≥3 external projects integrated **or** ≥1k billable diffs in 30 days post-launch.  
6. **Honesty:** Marketing does not claim Visual AI, Storybook parity, or “Percy replacement.”  
7. **Shared engine path:** Diff library usable from a future agency monitor job without rewrite.

---

## Kill criteria

Stop investing (archive docs, keep library internal-only) if **any** of:

| Trigger | Window | Rationale |
|---------|--------|-----------|
| < 2 design partners **and** < $100/mo attributable revenue | Day 90 | No willingness to pay beyond curiosity |
| Support load dominated by flake/false-positive complaints without fix path | Any | Trust death spiral; Applitools/Argos better fit |
| Argos (or similar) launches a **true** $0-floor metered API that matches our BYO diff price with better PR UX | Ongoing | Wedge closed |
| Eng estimate to reach “acceptable flake” exceeds 6 eng-weeks beyond MVP | Day 45 review | Category harder than expected |
| Strategy drift: team spending time on Storybook review UI | Any | Violates non-goals; reassign to agency monitor or cut |

**Soft yellow (pause, don’t kill):** Revenue only from internal/agency monitor reuse with zero external API adopters — fold into [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) and drop standalone GTM.

---

## Decision summary

| Question | Answer |
|----------|--------|
| Is the Percy/Chromatic floor real? | **Yes** — $199 / $179 published paid starts. |
| Is the category empty under that floor? | **No** — Argos ($100), Happo ($149), Playwright ($0), OSS. |
| Is there still a ForgeKit-shaped hole? | **Yes** — metered **API** + optional capture + credits/x402 + no monthly floor, on top of an existing screenshot business. |
| Should this outrank ship-verify / pSEO / benchmarks? | **No** — keep as **#4**; build when P0/P1 bandwidth allows or when agency monitor needs the engine. |
| Biggest honesty check | Winning means **not** becoming a bad Chromatic. It means selling **diffs like screenshots**. |

---

## Source checklist (research)

| Vendor | Primary URL |
|--------|-------------|
| Percy pricing | https://www.browserstack.com/pricing?product=percy |
| Percy billing docs | https://www.browserstack.com/docs/percy/overview/plans-and-billing/pages |
| Chromatic pricing | https://www.chromatic.com/pricing |
| Applitools platform pricing | https://applitools.com/platform-pricing/ |
| Argos pricing | https://argos-ci.com/pricing |
| Happo pricing | https://happo.io/pricing |
| Lost Pixel sunset | https://www.lost-pixel.com/blog/lost-pixel-team-is-joining-figma |
| Chromatic TurboSnap / billing changes | https://www.chromatic.com/blog/chromatic-changelog-august-2026/ |
