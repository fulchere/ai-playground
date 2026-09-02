# ForgeKit pSEO Compounding — Implementation Plan

**Source backlog:** [monetization-pseo-compounding.md](./monetization-pseo-compounding.md)  
**Research:** 15 parallel deep-research agents (Sep 2026) — indexation, ScreenshotOne playbook, comparison conversion, PLG/ToolShell, GEO, Zapier architecture, pricing, attribution, directories, migration guides, MCP pages, benchmarks, pruning, layered revenue, AI attribution tracking  
**Refinements:** 5 code-specific addenda (P0 indexation ops, P1-C ToolShell, P2 attribution pipeline, P3-E benchmark CI, P3 publish gate)  
**Status:** Ready to execute — **P0 indexation gate blocks all revenue work**

---

## Executive synthesis

ForgeKit's pSEO monetization thesis is **validated but narrower than headline numbers suggest**:

| Claim | Research verdict |
|-------|----------------|
| ScreenshotOne $32K MRR playbook | **Real** — but plateau at ~$33K from 9% monthly churn; took ~48 months |
| PDFShift passive pSEO | **Misattributed** — $8.5K/mo real, but Google Ads drove growth restart |
| 18% interactive signup | **Overstated** — use 19% playground→registration (DEV) or 24% engaged-demo cohort |
| 10–25× AI conversion | **Page-level only** — blended B2B AI traffic is 1.9–3× organic; high-intent commercial pages can hit 5–10× |
| Vercel 10% ChatGPT signups | **Verified** (June 2025 blog) |
| +40% GEO citation | **Verified** (Princeton GEO study — Statistics Addition, PA-WC +30–41%) |
| 50% indexation gate | **Correct** — do not expand corpus or run paid until passed |
| 70% prune gate | **Conservative and appropriate** at 3.8% index rate |

**The binding constraint is indexation (3.8% impression index rate), not templates or pricing.** Engineering is largely shipped. Revenue math only starts when ~224 commercial pages earn impressions.

**Highest-ROI sequence after indexation:**
1. Fix crawl priority (T0 inbound links, tail invisible to crawlers)
2. Retrofit 24 comparison/alternative pages (benchmark tables, migration CTAs, ToolShell)
3. Enrich 100 integrations + scale workflows 3→50
4. Wire attribution (cookie → signup → Stripe metadata)
5. GEO baseline (Otterly Lite, FAQPage, llms.txt)
6. Expand corpus post-gate (comparisons/alternatives 12→50+)
7. Layered revenue at 10K visits/mo

---

## Phase map

```
P0 Indexation (Wks 1–12)     → ≥50% impression index gate
P1 Conversion (Wks 8–16)     → ToolShell, migration CTAs, pricing on pages (parallel with late P0)
P2 Attribution & GEO (Wks 10–18) → GA4 AI channel, Otterly, signup survey, Stripe metadata
P3 Corpus expansion (post-50%) → comparisons 12→50, workflows 3→50, MCP pages
P4 Prune pilot (post-70%)    → screenshot tail cleanup
P5 Layered revenue (10K visits/mo) → email capture, sponsored listings, affiliates
```

---

## P0 — Indexation recovery (Weeks 1–12)

**Goal:** 3.8% → ≥50% impression index rate on commercial spine (~224 pages)  
**Diagnostic:** 928 "Discovered — not indexed" vs 2 "Crawled — not indexed" = **crawl-priority problem**, not mass quality rejection

### Week 1 — Baseline & inventory surgery

| Step | Action | Owner | Verification |
|------|--------|-------|--------------|
| 0.1 | Export GSC Page Indexing by template via `npm run pseo:gsc` + `/dashboard/pseo` | Ops | Segment table populated |
| 0.2 | Track **two rates** weekly: raw index (indexed÷total) AND impression index (pages with ≥1 impression÷published) | Ops | Both in week-N log |
| 0.3 | Classify templates: T0 commercial (~224), T2 screenshot-head (~500), T3 tail/qr (frozen) | Ops | Document in week log |
| 0.4 | **Verify screenshot tail fully invisible to crawlers** — not just sitemap-excluded: no internal links from indexed pages, `robots.txt` block OR `noindex` if still linked | Eng | Crawl simulation / GSC URL inspection sample |
| 0.5 | Audit sitemap: commercial-first order, <1K URLs/shard, honest `lastmod`, no `noindex` URLs in sitemap | Eng | `npm run pseo:seed -- --dry-run` + manual GSC check |
| 0.6 | Flatten redirect chains; eliminate soft 404s | Eng | GSC Coverage report |
| 0.7 | Confirm server health: TTFB <200ms, no 5xx spikes in Crawl Stats | Eng | GSC Crawl Stats |

### Weeks 2–4 — Internal link architecture

| Step | Action | Detail |
|------|--------|--------|
| 0.8 | Hub-and-spoke with cluster caps: hubs = `/comparisons`, `/integrations`, `/best-api`, `/alternatives`, `/workflows`, `/docs` | Max 20–50 spokes per hub, ≤3 clicks from homepage |
| 0.9 | Per T0 spoke: **≥8–15 contextual links** (1 up to hub, 3–5 siblings, 4–9 cross-cluster) | Target ≥3 inbound links from **already-indexed** pages per commercial spoke |
| 0.10 | Homepage → rotate top 10 commercial spokes weekly | `CommercialDiscoveryLinks` already on `/` + `/docs` — verify rotation |
| 0.11 | Wire `buildIncomingLinkMap()` to orphan-check CI (replace simulated rings) | Target <5% orphan rate on T0 |
| 0.12 | Vary anchor text programmatically (4–6 templates per link type) | Avoid identical anchors across 200 pages |

### Weeks 2–6 — Crawl demand signals

| Step | Action | Detail |
|------|--------|--------|
| 0.13 | Manual hub indexing: **10–15 URLs/day via GSC UI** (not API) | Priority: homepage, `/docs`, category hubs, top 5 per T0 template |
| 0.14 | URL Inspection cron (1,200/day) for **triage only** — track `coverageState` transitions | Do NOT treat as indexing accelerator |
| 0.15 | Re-submit `sitemap.xml` in GSC after every deploy changing hubs/schema/sitemap | Post-deploy checklist |
| 0.16 | Directory submissions (see P0-Directory below) | 2–4 week lag for first crawl from authority referrers |
| 0.17 | IndexNow on hub deploys only (~13 URLs) | Verify Bing WMT receipts |
| 0.18 | Complete Bing Webmaster Tools + IndexNow verification | [bing-webmaster-indexnow-checklist.md](../ops/bing-webmaster-indexnow-checklist.md) |

### Weeks 3–8 — Content differentiation (parallel insurance)

| Step | Action | Detail |
|------|--------|--------|
| 0.19 | Enrich T0 leaders via `pseo:enrich` (GSC impression ranking) | ≥8 distinct data points per page |
| 0.20 | **Halt jitter-based benchmark refresh** — replace with real CI data or show "pending measurement" | FTC substantiation risk on performance claims |
| 0.21 | Monitor crawled-not-indexed: alert if >5% of inspected URLs | Apply 4R framework immediately on any transition |

### Weekly scorecard (P0)

| Week | Indexed target | Discovered target | Impression index | Key action |
|------|---------------|-------------------|------------------|------------|
| W3 (now) | 137 | 928 | 3.8% | Baseline |
| W4 | 180–220 | 850–900 | 5–8% | Hub indexing + link density |
| W6 | 280–350 | 700–800 | 12–18% | Directory links live |
| W8 | 400–500 | 500–650 | 25–35% | W8 decision |
| W10 | 550–650 | 350–500 | 38–45% | Aggressive T0 link pass |
| W12 | 700–750 | <300 | **≥50%** | Resume publish at 25/day |

**Gate decision (Week 4):** Resume publish only if impression index ≥50% AND discovered count flat/declining 2 weeks. See [indexation-week-4-decision.md](../ops/indexation-week-4-decision.md).

### P0-Directory authority (parallel, Weeks 1–6)

Prioritized by effort/impact:

| Priority | Directory | Effort | Impact | Action |
|----------|-----------|--------|--------|--------|
| P0 | Postman API Network | 4–6 hrs | High (DA ~90, dev funnel) | Public workspace, verified publisher, OpenAPI collection, descriptive anchor text |
| P0 | GitHub org profile | 1 hr | High (dev tools) | Bio with canonical URL, link to `/docs` + `/benchmarks` |
| P1 | APIs.guru OpenAPI registry | 2 hrs | Medium (discoverability) | Submit OpenAPI spec |
| P1 | StackShare | 2 hrs | Medium (traffic + entity signal) | Product listing with integrations |
| P1 | Crunchbase | 2 hrs | Medium (entity/sameAs) | Company profile — name/URL must match schema exactly |
| P2 | AlternativeTo / SaaSHub | 1 hr each | Low–medium | Free listings |
| P2 | DEV.to (2 migration guides) | 4 hrs each | Medium (discovery, not link equity) | Canonical on `useforgekit.dev` |
| P3 | RapidAPI / Apify | 8+ hrs | Distribution (separate from pSEO) | Post-gate |

**Organization schema `sameAs[]`** — deploy after directory URLs live:

```json
{
  "@type": "Organization",
  "name": "ForgeKit",
  "url": "https://useforgekit.dev",
  "sameAs": [
    "https://www.postman.com/forgekit",
    "https://github.com/forgekit",
    "https://www.crunchbase.com/organization/forgekit",
    "https://stackshare.io/forgekit",
    "https://www.linkedin.com/company/forgekit"
  ]
}
```

Priority order for entity resolution: Wikidata > LinkedIn > Crunchbase > GitHub. Name and URL must match exactly across all profiles.

**Timeline:** Directory → first crawl 2–4 weeks; measurable indexation lift 6–10 weeks (secondary signal, not primary).

---

## P0 Refinement: Indexation Ops Playbook

**Baseline:** [indexation-week-3.md](../ops/indexation-week-3.md) (137 indexed, 928 discovered, 3.8% impression index)  
**Calendar anchor:** W3 = week of 2026-09-01 → W4 = 2026-09-08, W8 = 2026-10-06, W12 = 2026-11-03

---

### Definitions (use consistently in every weekly log)

| Term | Formula | Source |
|------|---------|--------|
| **Raw index rate** | GSC "Indexed" ÷ ("Indexed" + "Discovered" + "Crawled — not indexed") | GSC → Page indexing (manual) |
| **Impression index rate** | Pages with ≥1 impression (28d) ÷ published corpus | `npm run pseo:gsc` → `totals.indexRate` |
| **True index rate** | URL Inspection PASS ÷ inspected URLs | `gsc_url_inspections` table / `npm run pseo:weekly-log` |
| **T0 commercial spine** | `comparison` (12) + `best_api` (80) + `pdf` (10) + `alternative` (12) + `integration` (100) + `workflow` (3) = **217 URLs** | `data/pseo/*.json`, `WORKFLOW_TEMPLATES` |
| **T2 screenshot head** | First 150 slugs with `hasRealShotAsset(slug)` in sitemap | `SCREENSHOT_HEAD_LIMIT` in `src/lib/pseo/template-priority.ts` |
| **T3 screenshot tail** | ~850 published screenshot pages outside head segment | DB `pages` where `template='screenshot'` minus head |

**Pilot gate thresholds** (from `src/lib/pseo/pilot-gate.ts`):

| Impression index | Publish behavior |
|------------------|------------------|
| `< 0.50` | **Paused** (`batchLimit: 0`) |
| `0.50 – 0.69` | 25/day, frozen templates excluded |
| `≥ 0.70` | 30/day normal |

Frozen templates (always excluded): `screenshot`, `qr` (`FROZEN_PUBLISH_TEMPLATES`).

---

### 1. Weekly ops checklist (every Monday, ~45 min)

#### 1.1 GSC Page Indexing (manual UI — 10 min)

1. Open [Google Search Console](https://search.google.com/search-console) → property `https://useforgekit.dev`
2. **Indexing → Pages**
3. Record these five numbers in today's `docs/ops/indexation-week-N.md`:

| Field | GSC label |
|-------|-----------|
| `indexed_count` | Indexed |
| `discovered_count` | Discovered — currently not indexed |
| `crawled_not_indexed` | Crawled — currently not indexed |
| `noindex_count` | Excluded by 'noindex' tag |
| `redirect_count` | Page with redirect |

4. Compute raw index rate: `indexed_count / (indexed_count + discovered_count + crawled_not_indexed)`
5. **Red flag:** `crawled_not_indexed` > 5% of `(indexed + discovered + crawled_not_indexed)` → run `npm run pseo:url-triage` same day

#### 1.2 Automated metrics (CLI — 15 min)

Run from repo root with `.env.local` present (`GOOGLE_SERVICE_ACCOUNT_JSON`, `CRON_SECRET`, Supabase vars):

```bash
# 1. Auto-generate weekly snapshot (stdout → copy into week log)
npm run pseo:weekly-log > /tmp/indexation-week-$(date +%Y-%m-%d).md

# 2. Full GSC segment JSON (save for diff week-over-week)
npm run pseo:gsc | tee /tmp/gsc-$(date +%Y-%m-%d).json

# 3. Confirm production cron state matches local
npm run cron:test -- pseo-gsc --prod

# 4. URL triage (8 sample URLs, one per template)
npm run pseo:url-triage | tee /tmp/url-triage-$(date +%Y-%m-%d).json

# 5. Internal link orphan CI check
npm run pseo:orphan-check

# 6. Link density audit (T0 spokes) — see §4
npx tsx scripts/pseo/link-density-audit.ts 2>/dev/null || npx tsx -e "
import { buildIncomingLinkMap } from './src/lib/pseo/links.ts';
import { getAllPublishedSlugs } from './src/lib/pseo/data.ts';
import { COMMERCIAL_TEMPLATES, MID_INTENT_TEMPLATES } from './src/lib/pseo/template-priority.ts';
const T0 = new Set([...COMMERCIAL_TEMPLATES, ...MID_INTENT_TEMPLATES]);
const map = await buildIncomingLinkMap();
const spokes = getAllPublishedSlugs().filter(e => T0.has(e.template as any));
const rows = spokes.map(s => ({ path: s.path, template: s.template, inbound: map.get(s.path) ?? 0 }));
rows.sort((a,b) => a.inbound - b.inbound);
const avg = rows.reduce((s,r) => s + r.inbound, 0) / rows.length;
const below3 = rows.filter(r => r.inbound < 3);
const below8 = rows.filter(r => r.inbound < 8);
console.log(JSON.stringify({ avgInbound: +avg.toFixed(1), total: rows.length, below3: below3.length, below8: below8.length, worst10: rows.slice(0,10) }, null, 2));
"

# 7. Prune dry-run (never --apply before 70% gate)
npm run pseo:prune | tee /tmp/prune-$(date +%Y-%m-%d).json
```

> **Note:** If `scripts/pseo/link-density-audit.ts` does not exist yet, the inline `npx tsx -e` block above is the canonical audit. Promote to a script when wiring `buildIncomingLinkMap()` into CI (step 0.11).

#### 1.3 Dashboard review (5 min)

Open `https://useforgekit.dev/dashboard/pseo` and copy:

- Impression index rate (`pilotGate.indexation.current`)
- Per-template segment table: `template`, `published`, `indexRate`, `impressions`
- Inspection summary: PASS count, true index rate, fetch errors

#### 1.4 Supabase SQL (5 min)

Run in Supabase SQL editor:

```sql
-- Inspection coverage + crawled-not-indexed proxy
SELECT
  COUNT(*) AS inspected_total,
  COUNT(*) FILTER (WHERE verdict = 'PASS') AS pass_count,
  COUNT(*) FILTER (WHERE coverage_state = 'Crawled - currently not indexed') AS crawled_not_indexed,
  ROUND(100.0 * COUNT(*) FILTER (WHERE verdict = 'PASS') / NULLIF(COUNT(*), 0), 1) AS pass_pct,
  MAX(inspected_at) AS last_run
FROM gsc_url_inspections;

-- Discovered-queue composition (what's bloating the queue)
SELECT template, status, COUNT(*) AS cnt
FROM pages
GROUP BY template, status
ORDER BY cnt DESC;

-- Week-over-week impression index (from cron snapshots)
SELECT snapshot_date, index_rate, pages_in_search, published_count
FROM gsc_daily_snapshots
ORDER BY snapshot_date DESC
LIMIT 4;
```

#### 1.5 Manual hub indexing (10 min, Mon–Fri)

GSC → URL Inspection → paste URL → **Test live URL** → **Request indexing**

- **Quota:** 10 URLs/day (GSC UI limit ~10–15/day per property; do not use API for this)
- **Order:** Follow §3 list; check off in weekly log
- **Do not re-request** a URL within 7 days unless coverage state changed

#### 1.6 What to log (copy into `docs/ops/indexation-week-N.md`)

```markdown
## Week N — YYYY-MM-DD

### Track A — GSC Page Indexing (manual)
| indexed | discovered | crawled_not_indexed | raw_index_rate |
|---------|------------|---------------------|----------------|
|         |            |                     |                |

### Track B — Impression index (28d)
| impression_index_rate | pages_w_impressions | clicks | impressions | published |
|-----------------------|---------------------|--------|-------------|-----------|
|                       |                     |        |             |           |

### Track C — URL Inspection
| inspected | PASS | pass_pct | crawled_not_indexed (inspected) | coverage_pct_of_corpus |
|-----------|------|----------|--------------------------------|------------------------|
|           |      |          |                                |                        |

### Track D — Link density (T0 spokes)
| avg_inbound | spokes_below_3 | spokes_below_8 | worst_spoke | inbound |
|-------------|----------------|----------------|-------------|---------|
|             |                |                |             |         |

### Track E — Screenshot tail
| tail_published | tail_in_sitemap | tail_linked_from_commercial | pass |
|----------------|-----------------|----------------------------|------|
|                |                 |                            |      |

### Hub indexing this week
- [ ] Day 1: URL #___
- [ ] Day 2: URL #___
...

### WoW delta
- Discovered Δ: ___ (target: negative by W4+)
- Impression index Δ: ___pp
- Indexed Δ: ___
```

#### 1.7 Post-deploy checklist (after any merge to `main` touching sitemap, links, schema, or hubs)

```bash
# 1. Verify IndexNow deploy ping (GitHub Action or manual)
npm run cron:test -- pseo-indexnow --prod
# Expected: { "ok": true, "indexNow": { "ok": true, "status": 200, "urlCount": 13 } }

# 2. Re-submit sitemap in GSC UI
#    GSC → Sitemaps → https://useforgekit.dev/sitemap.xml → Resubmit

# 3. Verify sitemap ordering (commercial first)
curl -s https://useforgekit.dev/sitemap.xml | head -20

# 4. Dry-run seed integrity
npm run pseo:seed -- --dry-run
```

---

### 2. Contingency playbook — discovered count not decreasing by W8

**Trigger:** Week of 2026-10-06 (W8), `discovered_count ≥ 800` OR WoW decrease `< 50` for 2 consecutive weeks, while `impression_index_rate < 15%`.

**Diagnosis sequence (Day 1):**

```bash
# A. Confirm queue composition
npm run pseo:gsc | jq '.segments[] | {template, published, pagesInSearch, indexRate}'

# B. Count screenshot tail in discovered queue (proxy: published minus sitemap)
curl -s https://useforgekit.dev/sitemap-screenshots-head.xml 2>/dev/null | grep -c '<loc>' || echo "0"
# Compare to: SELECT COUNT(*) FROM pages WHERE template='screenshot' AND status='published';

# C. Coverage state breakdown
# SQL: SELECT coverage_state, COUNT(*) FROM gsc_url_inspections GROUP BY 1 ORDER BY 2 DESC;
```

#### Action ladder (execute in order; stop when discovered drops ≥100 WoW)

| Priority | Action | File(s) | Verification |
|----------|--------|---------|--------------|
| **P0** | Expand inspection priority templates beyond comparison/alternative | `src/lib/pseo/page-paths.ts` — add `"best_api"`, `"pdf"`, `"integration"` to `PRIORITY_TEMPLATES` | Re-deploy; confirm `pseo-gsc-inspect` inspects T0 spokes first |
| **P0** | Raise priority cap from 50 → 100 | `src/app/api/cron/pseo-gsc-inspect/route.ts` — `PRIORITY_INSPECT_CAP = 100` | `npm run cron:test -- pseo-gsc-inspect --prod --full` |
| **P0** | Bulk-noindex screenshot tail in DB (not just metadata) | Run SQL: `UPDATE pages SET status='noindex' WHERE template='screenshot' AND attributes->>'path' NOT IN (...)` for slugs outside `SCREENSHOT_HEAD_LIMIT` head; or `npm run pseo:prune` dry-run review | GSC noindex count rises; discovered should fall in 2–4 weeks |
| **P1** | Cap hub outbound links to head-only slugs | `src/app/screenshots/page.tsx` — limit `topTargets` to `listSeededShotSlugs()` or first 20 with `hasRealShotAsset`; `src/app/screenshots/[site]/page.tsx` — category hubs: `.slice(0, 30)` not 100 | `rg '/screenshots/' src/app/comparisons src/app/alternatives src/app/best-api src/app/pdf src/components/seo` returns 0 tail slugs |
| **P1** | Increase cross-category link density on weak T0 templates | `src/lib/pseo/links.ts` — bump `crossComparisonLinks(2)` → `(4)`, `pickSiblings` count 4 → 6 for `getIntegrationLinks`, `getBestApiLinks` | Link density audit: `spokes_below_3` → 0 |
| **P1** | Expand homepage/docs commercial discovery rotation | `src/components/seo/CommercialDiscoveryLinks.tsx` — `.slice(0, 6)` → `.slice(0, 10)` for competitors; add integrations column | Visual check on `/` and `/docs` |
| **P1** | Add editorial cross-links for under-linked templates | `src/lib/pseo/link-graph.ts` — `EDITORIAL_LINKS.integration`, `EDITORIAL_LINKS.best_api` arrays | `npm run pseo:orphan-check` passes |
| **P2** | Wire real link graph into CI (replace simulated rings) | `scripts/pseo/orphan-check.mjs` — import `buildIncomingLinkMap` from `src/lib/pseo/links.ts` instead of `buildLinkMap()` simulation | CI fails on real orphans |
| **P2** | Enrich top impression pages | `npm run pseo:enrich` → update JSON → `npm run pseo:seed -- --dry-run` | Content diff only on leaders |
| **P2** | Escalate manual GSC indexing to 15/day for 2 weeks | §3 URLs #8–15 (commercial spokes) | Log in week doc |
| **P3** | Directory authority blitz (if not done) | Postman API Network, GitHub org — see P0-Directory table | Referring domains in GSC Links report at W10+ |
| **Never** | Resume bulk publish | `src/lib/pseo/pilot-gate.ts` blocks at `<50%` | Confirm `/api/cron/pseo-publish` returns `paused: true` |

**Rollback criteria:** If commercial clicks (28d) drop >10% after P0 tail-noindex batch, revert DB status for screenshot head slugs only and re-deploy.

---

### 3. Hub indexing priority list — exact 15 URLs, strict order

Request via GSC UI only. One pass through this list = 15 days at 1/day, or 2 days at 10/day (do #1–10 Mon, #11–15 Tue).

| # | URL | Rationale | Template tier |
|---|-----|-----------|---------------|
| 1 | `https://useforgekit.dev/` | Root authority; `CommercialDiscoveryLinks` origin | Static |
| 2 | `https://useforgekit.dev/docs` | Indexed hub; high crawl frequency | Static |
| 3 | `https://useforgekit.dev/comparisons` | T0 hub; 12 spokes depend on it | Hub |
| 4 | `https://useforgekit.dev/best-api` | T0 hub; 80 spokes, weakest index rate | Hub |
| 5 | `https://useforgekit.dev/alternatives` | T1 hub; high conversion intent | Hub |
| 6 | `https://useforgekit.dev/integrations` | T1 hub; 100 spokes, NEUTRAL triage | Hub |
| 7 | `https://useforgekit.dev/workflows` | Commercial hub; only 3 spokes, high uniqueness | Hub |
| 8 | `https://useforgekit.dev/pdf/html-to-pdf` | Top PDF spoke; PASS in W3 triage | T0 spoke |
| 9 | `https://useforgekit.dev/comparisons/puppeteer-vs-forgekit` | #1 competitor; PASS in W3 triage | T0 spoke |
| 10 | `https://useforgekit.dev/alternatives/puppeteer` | Migration intent; PASS in W3 triage | T1 spoke |
| 11 | `https://useforgekit.dev/comparisons/playwright-vs-forgekit` | #2 competitor by priority list | T0 spoke |
| 12 | `https://useforgekit.dev/comparisons/browserless-vs-forgekit` | #3 competitor | T0 spoke |
| 13 | `https://useforgekit.dev/best-api/screenshot-api/nodejs` | Top best-api; NEUTRAL in W3 triage (needs links) | T0 spoke |
| 14 | `https://useforgekit.dev/integrations/nextjs` | Top integration; NEUTRAL in W3 triage | T1 spoke |
| 15 | `https://useforgekit.dev/tools/screenshot` | ToolShell anchor; in `DEPLOY_INDEXNOW_PATHS` | Static/tool |

**Explicitly deprioritized** (do not manual-index before list complete): `/privacy`, `/terms`, `/openapi.json`, `/screenshots/google-com` (T2), individual screenshot tail URLs.

**After list complete (round 2, days 16–30):** Top 5 remaining comparisons by competitor priority: `screenshotone`, `urlbox`, `pdfshift`, `apiflash`, `wkhtmltopdf` — paths from `data/pseo/competitors.json` order.

---

### 4. Internal linking audit — inbound link density per T0 spoke

#### 4.1 Primary method: `buildIncomingLinkMap()` (production link graph)

```bash
npx tsx -e "
import { buildIncomingLinkMap } from './src/lib/pseo/links.ts';
import { getAllPublishedSlugs } from './src/lib/pseo/data.ts';
import { COMMERCIAL_TEMPLATES, MID_INTENT_TEMPLATES } from './src/lib/pseo/template-priority.ts';

const T0 = new Set([...COMMERCIAL_TEMPLATES, ...MID_INTENT_TEMPLATES]);
const map = await buildIncomingLinkMap();
const spokes = getAllPublishedSlugs().filter(e => T0.has(e.template as typeof COMMERCIAL_TEMPLATES[number]));
const rows = spokes.map(s => ({ path: s.path, template: s.template, inbound: map.get(s.path) ?? 0 }));
rows.sort((a, b) => a.inbound - b.inbound);

const byTemplate: Record<string, { count: number; sum: number; min: number }> = {};
for (const r of rows) {
  const t = byTemplate[r.template] ?? { count: 0, sum: 0, min: Infinity };
  t.count++; t.sum += r.inbound; t.min = Math.min(t.min, r.inbound);
  byTemplate[r.template] = t;
}

console.log(JSON.stringify({
  totalSpokes: rows.length,
  avgInbound: +(rows.reduce((s,r) => s + r.inbound, 0) / rows.length).toFixed(1),
  below3: rows.filter(r => r.inbound < 3).length,
  below5: rows.filter(r => r.inbound < 5).length,
  below8: rows.filter(r => r.inbound < 8).length,
  byTemplate: Object.fromEntries(Object.entries(byTemplate).map(([k,v]) => [k, { avg: +(v.sum/v.count).toFixed(1), min: v.min, count: v.count }])),
  worst15: rows.slice(0, 15),
}, null, 2));
"
```

#### 4.2 Thresholds by week

| Week | Avg inbound (T0 spokes) | Spokes with `< 3` inbound | Spokes with `< 8` inbound |
|------|-------------------------|---------------------------|---------------------------|
| W4 | ≥ 3.0 | ≤ 10% of spokes (≤ 22) | — |
| W8 | ≥ 3.0 | ≤ 5% (≤ 11) | ≤ 50% |
| W12 (50% gate) | ≥ 5.0 | 0 | ≤ 20% |
| 70% gate | ≥ 8.0 | 0 | ≤ 5% |

#### 4.3 CI gate (current vs target)

| Check | Command | Pass criteria | File |
|-------|---------|---------------|------|
| **Current CI** (simulated rings) | `npm run pseo:orphan-check` | All pages ≥ 3 inbound | `scripts/pseo/orphan-check.mjs` |
| **Target CI** (real graph) | Wire `buildIncomingLinkMap()` per step 0.11 | T0 spokes ≥ 3 inbound; sitewide < 5% orphans | `src/lib/pseo/links.ts:168` |

#### 4.4 Indexed-page inbound (advanced — weekly, optional)

`buildIncomingLinkMap()` counts all inbound links, not just from indexed pages. To approximate "indexed inbound":

```sql
-- URLs Google says are indexed (PASS verdict)
CREATE TEMP TABLE indexed_urls AS
SELECT url FROM gsc_url_inspections WHERE verdict = 'PASS';

-- Manual: for each spoke in worst15 list, count inbound links
-- from pages whose URL appears in indexed_urls
-- (Full automation = future script; triage with url-triage PASS templates first)
```

**Pragmatic W4–W8 shortcut:** If a template's URL triage verdict is `NEUTRAL` and inbound `< 5`, prioritize editorial links in `src/lib/pseo/link-graph.ts` `EDITORIAL_LINKS` for that template.

---

### 5. Screenshot tail verification checklist

**Goal:** Tail (~850 URLs) must not be discoverable from indexed commercial pages or sitemap. Head-only in sitemap.

#### 5.1 Sitemap exclusion

```bash
# Head segment URL count (expect ≤ 150; may be 0 if no shot assets seeded)
curl -s https://useforgekit.dev/sitemap-screenshots-head.xml | grep -c '<loc>'

# Confirm tail slugs absent (pick 3 known tail slugs from DB)
TAIL_SLUG="some-obscure-domain-com"  # replace with slug ranked > 150 in screenshot-targets.json
curl -s https://useforgekit.dev/sitemap-screenshots-head.xml | grep -F "$TAIL_SLUG" && echo "FAIL: tail in sitemap" || echo "PASS"

# Commercial sitemap has no screenshot tail
curl -s https://useforgekit.dev/sitemap-commercial.xml | grep -c '/screenshots/'  # expect 0
```

**Code refs:** `src/lib/pseo/sitemap.ts:77-82` (`screenshotHeadSlugs()`), `SCREENSHOT_HEAD_LIMIT = 150` in `src/lib/pseo/template-priority.ts`.

#### 5.2 Noindex metadata on tail

```bash
# Tail pages must serve noindex (no real shot asset = noindex)
TAIL_SLUG="event-ticket"  # or any slug NOT in shot-assets manifest
curl -s "https://useforgekit.dev/screenshots/${TAIL_SLUG}" | grep -i 'noindex' || echo "FAIL: missing noindex"

# Head page (if asset exists) must NOT be noindex
HEAD_SLUG="google-com"
curl -s "https://useforgekit.dev/screenshots/${HEAD_SLUG}" | grep -i 'noindex' && echo "WARN: head is noindex" || echo "PASS"
```

**Code ref:** `src/app/screenshots/[site]/page.tsx:48` — `noIndex: !hasRealShotAsset(slug)`.

#### 5.3 No inbound links from commercial/T0 pages

```bash
# Commercial page components must not link to /screenshots/{slug} leaf URLs
rg '/screenshots/' \
  src/app/comparisons \
  src/app/alternatives \
  src/app/best-api \
  src/app/pdf \
  src/app/integrations \
  src/components/seo/CommercialDiscoveryLinks.tsx \
  src/components/layout/SiteFooter.tsx
# PASS: only /screenshots hub (no leaf slugs) in SiteFooter
# FAIL: any /screenshots/{slug} in T0 template dirs

# crossScreenshotLinks in links.ts only uses first 2 targets (head)
rg 'crossScreenshotLinks' src/lib/pseo/links.ts
# Verify count=2 on pdf and comparison link builders

# Hub page must not expose > 50 tail slugs (W3 ships 20 + 30 category)
rg 'getScreenshotTargets\(' src/app/screenshots/page.tsx
# PASS: getScreenshotTargets(20), getScreenshotTargetsByCategory(.*, 10)
```

#### 5.4 robots.txt

```bash
curl -s https://useforgekit.dev/robots.txt | grep -i screenshot
# PASS: no Disallow for /screenshots/ (tail uses noindex, not robots block)
# Current: src/app/robots.ts — no screenshot disallow (correct)
```

#### 5.5 DB published count vs head

```sql
SELECT
  COUNT(*) FILTER (WHERE status = 'published') AS tail_plus_head_published,
  COUNT(*) FILTER (WHERE status = 'noindex') AS noindex_count
FROM pages
WHERE template = 'screenshot';
```

**Pass criteria (log in Track E):**

| Check | Pass |
|-------|------|
| `sitemap-screenshots-head.xml` loc count ≤ 150 | ☐ |
| Tail slug absent from all sitemap shards | ☐ |
| Tail URLs return `noindex` in HTML | ☐ |
| Zero `/screenshots/{slug}` links from T0 template source dirs | ☐ |
| `crossScreenshotLinks` count ≤ 2 per builder | ☐ |
| Hub page lists ≤ 50 leaf screenshot URLs | ☐ |

---

### 6. Week 4 / 8 / 12 decision trees

#### 6.1 Week 4 — 2026-09-15 (prune prep + publish gate check)

**Fill:** [`docs/ops/indexation-week-4-decision.md`](../ops/indexation-week-4-decision.md)

```
START
├─ impression_index_rate ≥ 50%?
│   ├─ YES → discovered flat/declining 2 weeks?
│   │   ├─ YES → ✅ RESUME publish (25/day commercial only)
│   │   └─ NO  → ⏸ Stay paused; investigate discovered queue (§2)
│   └─ NO  → continue below
│
├─ impression_index_rate ≥ 5%?
│   ├─ YES → discovered_count decreased ≥ 30 from W3?
│   │   ├─ YES → ✅ ON TRACK for W8; continue hub indexing + links
│   │   └─ NO  → ⚠️ EARLY WARNING; run §5 screenshot tail checklist + §4 link audit
│   └─ NO  → 🔴 OFF TRACK; escalate §2 P0 actions immediately (don't wait for W8)
│
├─ crawled_not_indexed > 5% of inspected?
│   ├─ YES → run npm run pseo:url-triage; enrich flagged URLs; check canonical regressions
│   └─ NO  → continue
│
├─ Prune pilot prep (≥70% gate)?
│   └─ impression_index_rate ≥ 70% → NO at W4 → ❌ NO-GO prune prep
│       Action: npm run pseo:prune (dry-run only)
│
└─ OUTPUT: Update indexation-week-4-decision.md sign-off checklist
```

| Metric | W4 target (scorecard) | W4 action if missed |
|--------|----------------------|---------------------|
| Indexed (GSC) | 180–220 | Increase manual indexing to 15/day |
| Discovered | 850–900 (decreasing) | §2 contingency if flat |
| Impression index | 5–8% | §4 link density pass on `best_api` + `integration` |
| Inspection coverage | ≥ 10% corpus (~141 URLs) | Confirm `pseo-gsc-inspect` cron running daily |

#### 6.2 Week 8 — 2026-10-13 (corpus expansion gate + P1 parallel start)

**Fill:** [`docs/ops/indexation-week-8-decision.md`](../ops/indexation-week-8-decision.md)

```
START
├─ impression_index_rate ≥ 50%?
│   ├─ YES → ✅ PASS 50% gate → resume publish 25/day; begin P3 corpus expansion planning
│   └─ NO  → continue
│
├─ impression_index_rate ≥ 25%?
│   ├─ YES → ✅ Begin P1 parallel (ToolShell on top 4 alternatives + 4 comparisons only)
│   │         Publish stays PAUSED until 50%
│   └─ NO  → ⏸ P1 blocked; all engineering on P0 indexation
│
├─ discovered_count ≤ 650?
│   ├─ YES → ✅ Queue draining on schedule
│   └─ NO  → 🔴 CONTINGENCY §2 full ladder (discovered ≥ 800 = mandatory)
│
├─ indexed_count ≥ 400?
│   ├─ YES → on track for W12
│   └─ NO  → audit sitemap submit date + directory backlinks (GSC Links report)
│
├─ T0 avg inbound ≥ 3?
│   ├─ NO  → PR to links.ts + CommercialDiscoveryLinks.tsx before any other work
│   └─ YES → continue
│
├─ crawled_not_indexed (inspected) > 5%?
│   ├─ YES → 4R framework on affected templates; npm run pseo:enrich on leaders
│   └─ NO  → continue
│
└─ Prune execute?
    └─ impression_index_rate ≥ 70%? → NO → dry-run only
```

| Metric | W8 target | Mandatory action if missed |
|--------|-----------|---------------------------|
| Impression index | 25–35% | §2 contingency if `< 15%` |
| Indexed | 400–500 | Hub indexing round 2 (§3 days 16–30) |
| Discovered | 500–650 | §2 full ladder if `≥ 800` |
| T0 indexed (40%) | ≥ 87 of 217 | Per-template link pass in `links.ts` |
| Inspection coverage | ≥ 50% corpus (~705 URLs) | Raise `PRIORITY_INSPECT_CAP` to 100 |

#### 6.3 Week 12 — 2026-11-10 (50% gate — resume publish)

```
START
├─ impression_index_rate ≥ 50%?
│   ├─ YES → discovered flat/declining 2 weeks?
│   │   ├─ YES → ✅ PASS → decidePublishCadence() returns batchLimit: 25
│   │   │         Action: confirm pseo-publish cron unpaused; commercial only; screenshot/qr frozen
│   │   └─ NO  → ⏸ Hold at paused; queue still growing
│   └─ NO  → continue
│
├─ impression_index_rate ≥ 40%?
│   ├─ YES → ⚠️ EXTEND P0 by 4 weeks; W16 re-decision; do NOT expand corpus
│   └─ NO  → 🔴 STRATEGY REVIEW: audit template quality, consider 410 pilot on screenshot tail (dry-run first)
│
├─ discovered_count < 300?
│   ├─ YES → ✅ aligned with scorecard
│   └─ NO  → queue still bloated; execute §2 P0 tail-noindex if not done
│
├─ indexed_count ≥ 700?
│   └─ informational; impression index is the gate metric
│
└─ Never at W12:
    ├─ pseo:prune --apply (needs 70%)
    ├─ screenshot/qr bulk publish
    └─ paid ads to commercial pages
```

| Metric | W12 target | Gate |
|--------|------------|------|
| Impression index | **≥ 50%** | `PILOT_GATE_TARGETS.reduceCadence` in `pilot-gate.ts` |
| Discovered | < 300 | Soft; directional only |
| Publish cadence | 25/day commercial | `REDUCED_BATCH_LIMIT` until 70% |
| T0 avg inbound | ≥ 5 | Per success metrics dashboard |

---

### 7. Integration with existing crons

#### 7.1 Cron schedule (UTC, from `vercel.json`)

| Cron route | Schedule | Purpose | Ops action |
|------------|----------|---------|------------|
| `/api/cron/pseo-gsc-inspect` | `0 7 * * *` (07:00 daily) | Inspect up to 1,200 URLs; 50 priority cap | Review PASS rate Monday; check email alert if `< 5%` PASS |
| `/api/cron/pseo-gsc` | `0 8 * * *` (08:00 daily) | Fetch GSC 28d metrics; save `gsc_daily_snapshots`; pilot gate alert | Monday: compare snapshot to `npm run pseo:gsc` |
| `/api/cron/pseo-publish` | `0 10 * * *` (10:00 daily) | Publish worker (currently paused at `< 50%`) | Confirm JSON shows `paused: true` until gate |
| `/api/cron/pseo-indexnow` | **Deploy only** (not in `vercel.json` crons) | Ping 13 hub URLs | Triggered by `.github/workflows/indexnow-deploy.yml` on prod deploy |

#### 7.2 `pseo-gsc` (impression index + alerts)

**Local test:**
```bash
npm run cron:test -- pseo-gsc --prod
```

**What it does** (`src/app/api/cron/pseo-gsc/route.ts`):
- Builds report via `buildGscReport()` → `totals.indexRate` = impression index rate
- Saves to `gsc_daily_snapshots`
- Emails if impression index `< 70%` (pilot gate target — fires every day until passed)
- Emails on impression vs true rate divergence `> 20pp` (`indexRateDivergenceAlert` threshold in `src/lib/alerts/gsc-alerts.ts:38`)

**Monday read:** `report.pilotGate.indexation.current` and `report.segments[]`.

#### 7.3 `pseo-gsc-inspect` (triage only — not an indexing accelerator)

**Local test:**
```bash
npm run cron:test -- pseo-gsc-inspect          # 10 URLs, streamed
npm run cron:test -- pseo-gsc-inspect --full   # 300 URLs (~5–10 min)
```

**Priority logic** (`src/lib/pseo/gsc-persistence.ts:205-244`):
1. Up to 50 URLs from `PRIORITY_TEMPLATES` = `hub`, `comparison`, `alternative` (`src/lib/pseo/page-paths.ts:13`)
2. Remainder: oldest-inspected rotation from non-priority corpus
3. Daily limit: 1,200 (`DAILY_INSPECT_LIMIT`)

**Ops rule:** Do not increase limit beyond 1,200. Use data for triage and coverage tracking only. Manual GSC indexing (§3) is the Google crawl-demand signal.

**Coverage target:** `inspected_count / published_count` ≥ 10% by W4, ≥ 50% by W8, ≥ 80% by W12.

#### 7.4 IndexNow (Bing/Yandex — deploy + publish)

| Trigger | Mechanism | URLs | File |
|---------|-----------|------|------|
| **Production deploy** | `.github/workflows/indexnow-deploy.yml` → `GET /api/cron/pseo-indexnow` | 13 hubs (`DEPLOY_INDEXNOW_PATHS`) | `src/lib/pseo/indexnow-deploy.ts` |
| **Publish batch** (when unpaused) | `pseo-publish` cron → `runPublishWorker()` | New leaf paths only (≤ 500) | `src/lib/pseo/publish-worker.ts:98` |
| **Manual** | `npm run pseo:indexnow` or `npm run cron:test -- pseo-indexnow --prod` | Same 13 hubs | `scripts/pseo/indexnow.ts` |

**Hub list (13 URLs):**
`/`, `/docs`, `/screenshots`, `/pdf`, `/qr-codes`, `/comparisons`, `/alternatives`, `/integrations`, `/best-api`, `/workflows`, `/screenshots/saas`, `/screenshots/news`, `/screenshots/ecommerce`

**Monday verify (after any deploy):**
1. Bing WMT → URL Submission → IndexNow → confirm receipts (see `docs/ops/bing-webmaster-indexnow-checklist.md`)
2. `npm run cron:test -- pseo-indexnow --prod` → `urlCount: 13`, `status: 200`
3. Alert on 403/422 → check `INDEXNOW_KEY` and `/{key}.txt` rewrite

**Do not:** Add commercial spoke URLs to `DEPLOY_INDEXNOW_PATHS` — Bing treats full-corpus pings as batch mode.

#### 7.5 Monday cron health check (2 min)

```bash
# Confirm last 3 days of snapshots exist
# SQL: SELECT snapshot_date, index_rate FROM gsc_daily_snapshots ORDER BY 1 DESC LIMIT 3;

# Confirm inspect cron ran
# SQL: SELECT MAX(inspected_at) FROM gsc_url_inspections;
# Expected: within last 26 hours

# Check email for [ForgeKit pSEO] alerts over the past week
# Subjects: "Pilot gate below target", "Index rate divergence", "URL Inspection fetch errors", "Low URL Inspection PASS rate"
```

#### 7.6 Publish worker interaction

When impression index crosses 50%, `decidePublishCadence()` in `src/lib/pseo/pilot-gate.ts` automatically sets `batchLimit: 25`. The `pseo-publish` cron at 10:00 UTC picks this up via GSC snapshot. **No manual env change needed.**

Verify after gate:
```bash
npm run cron:test -- pseo-publish --prod
# Expect: { "paused": false, "batchLimit": 25, "excludedTemplates": ["screenshot", "qr", ...] }
```

---

### Quick-reference: file map for indexation ops

| Concern | File |
|---------|------|
| Publish gate logic | `src/lib/pseo/pilot-gate.ts` |
| Link graph + inbound map | `src/lib/pseo/links.ts`, `src/lib/pseo/link-graph.ts` |
| Sitemap head/tail split | `src/lib/pseo/sitemap.ts`, `src/lib/pseo/template-priority.ts` |
| Screenshot noindex | `src/app/screenshots/[site]/page.tsx` |
| Inspection priority | `src/lib/pseo/page-paths.ts`, `src/lib/pseo/gsc-persistence.ts` |
| IndexNow hubs | `src/lib/pseo/indexnow-deploy.ts` |
| Commercial discovery links | `src/components/seo/CommercialDiscoveryLinks.tsx` |
| Weekly log generator | `scripts/pseo/weekly-log.ts` |
| Orphan CI | `scripts/pseo/orphan-check.mjs` |
| Ops logs | `docs/ops/indexation-week-*.md` |
| Gate holds | `docs/ops/indexation-gates.md` |

[REDACTED]

---

## P1 — Commercial page conversion (Weeks 8–16, starts late P0)

**Gate:** Begin ToolShell on top pages only after impression index ≥25%; full rollout post-50%

### P1-A — Comparison page upgrades (24 pages)

**Target:** 2–4% visitor→signup on `/comparisons/*`

| Step | Component | Implementation |
|------|-----------|----------------|
| 1.1 | Answer-first TL;DR | 40–80 word verdict in H1 area |
| 1.2 | Sticky + above-fold CTA | Extend `ComparisonCta` beyond `below_table`; add `?ref=comparison&competitor={slug}` |
| 1.3 | Side-by-side output demo | ForgeKit live + competitor benchmark still (not live competitor API) |
| 1.4 | Live benchmark strip | Wire `screenshot-benchmark` CI data to `comparisonTableRows()` |
| 1.5 | "When ForgeKit is NOT right" section | Honest trade-off framing (+13.8% CVR per Grow & Convert) |
| 1.6 | ≥1 competitor-win row in every table | Trust signal |
| 1.7 | Schema: `SoftwareApplication` + `ItemList` two `Product` entities in `@graph` | Alongside existing `faqPage()` |
| 1.8 | Methodology footer + trademark disclaimer | FTC/nominative fair use |
| 1.9 | A/B test CTA variants on top 5 pages by GSC impressions | Min 2,400 visitors/variant |

### P1-B — Alternatives page upgrades (24 pages)

**Target:** Highest paid conversion (1.5–2× comparison pages)

| Step | Component | Implementation |
|------|-----------|----------------|
| 1.10 | Migration-intent CTA copy | "See your migration plan" / "Start free migration" — replace generic "Get API key" in `AlternativeCta` |
| 1.11 | Hero `AlternativeCta` at `placement="hero"` | |
| 1.12 | Timeline + risks/mitigations section | "Typical migration: 1–3 days" |
| 1.13 | Runnable migration code | Upgrade `migrationCodeExample()` from stubs to source-specific (Puppeteer, Browserless, wkhtmltopdf) |
| 1.14 | `LiveApiDemo` with pre-filled migration snippet | |
| 1.15 | Link to full migration guide (post-P3) | |

### P1-C — ToolShell on top 20 commercial pages

**Rollout order:**

| Priority | Pages | Demo type |
|----------|-------|-----------|
| P0 | 4 top `/alternatives/*` | Screenshot compare ToolShell |
| P0 | 4 top `/comparisons/*` | Side-by-side output |
| P1 | 8 top `/integrations/*` | ToolShell + StackBlitz starter (`ctl=1`) |
| P1 | 4 top `/best-api/*` | ToolShell per language |
| P2 | `/tools/screenshot` | Full reference implementation |

**Security architecture (public demos):**

```
Browser → POST /api/v1/screenshot
          Header: X-ForgeKit-Playground: 1
          (no API key)
       → middleware: IP rate limit 10 req/hr
       → inject FORGEKIT_DEMO_API_KEY server-side
       → SSRF block on URL param
       → watermark on output (applyBadgeToPng)
```

**Performance budget:** LCP ≤2.5s, defer StackBlitz behind click-to-load, reserve `min-height: 480px` for demo shell.

**Planning targets:** 1–3% visitor→signup pre-interactive; 2–5% post-ToolShell (conservative vs 19–24% engaged-cohort figures).

---

## P1-C Refinement: ToolShell Rollout Specification

**Gate:** Begin P0 batch only when impression index ≥25%; expand to all 20 when ≥50% ([pilot-gate.mjs](../../scripts/pseo/pilot-gate.mjs)).

**Shared infra (new files):**

| File | Purpose |
|------|---------|
| `src/lib/pseo/toolshell-config.ts` | Per-slug `ToolShellProps` + `TOOLSHELL_ROLLOUT_SLUGS` allowlist |
| `src/lib/pseo/toolshell-candidates.ts` | GSC-ranked slug selection (`fetchGscPageMetrics`) |
| `src/components/pseo/ComparisonDemoPreview.tsx` | Side-by-side ForgeKit live + competitor still |
| `src/components/pseo/StackBlitzEmbedLazy.tsx` | Click-to-load iframe (`min-h-[28rem]`) |
| `scripts/pseo/toolshell-candidates.mjs` | CI script: print top-20 candidates JSON |

**Instrumentation hook (add to `ToolShell.tsx`):** fire `toolshell_*` events (see §6) inside `run()` and on mount when `toolName` is in `TOOLSHELL_ROLLOUT_SLUGS`.

---

### 1. Exact list of 20 pages (slug + template + GSC selection criteria)

**Selection query** (run weekly via `npm run pseo:toolshell-candidates`):

```ts
// src/lib/pseo/toolshell-candidates.ts
import { fetchGscPageMetrics } from "@/lib/gsc/search-analytics";

const TEMPLATE_QUOTAS = {
  alternative: 4,
  comparison: 4,
  integration: 8,
  best_api: 4,
} as const;

export async function rankToolshellCandidates() {
  const metrics = await fetchGscPageMetrics(28);
  return Object.entries(TEMPLATE_QUOTAS).flatMap(([template, quota]) =>
    metrics
      .filter((m) => m.template === template && m.impressions >= 1)
      .sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks)
      .slice(0, quota)
      .map((m) => ({
        url: m.page,
        slug: slugFromPath(m.page, template),
        template,
        impressions: m.impressions,
        clicks: m.clicks,
      })),
  );
}
```

**Hard filters (all candidates):**

| Filter | Rule |
|--------|------|
| Template | `alternative`, `comparison`, `integration`, `best_api` only (`COMMERCIAL_TEMPLATES` + integrations + best-api per [segments.ts](../../src/lib/gsc/segments.ts)) |
| Impressions | ≥1 in trailing 28 days (`fetchGscPageMetrics(28)`) |
| Indexation | Page URL returns 200 + in sitemap (not `noindex`) |
| Exclusions | Three-way comparisons (`isThreeWay()` in [comparisons page](../../src/app/comparisons/[competitor]/page.tsx)); screenshot/pdf/qr tail |
| Tie-break | Higher clicks → lower avg position → fallback priority list below |

**Fallback slugs when GSC unconfigured** (ship order; replace dynamically once GSC live):

| # | Slug | Template | Path | Demo type |
|---|------|----------|------|-----------|
| 1 | `puppeteer` | alternative | `/alternatives/puppeteer` | Screenshot compare |
| 2 | `screenshotone` | alternative | `/alternatives/screenshotone` | Screenshot compare |
| 3 | `browserless` | alternative | `/alternatives/browserless` | Screenshot compare |
| 4 | `wkhtmltopdf` | alternative | `/alternatives/wkhtmltopdf` | PDF compare |
| 5 | `puppeteer-vs-forgekit` | comparison | `/comparisons/puppeteer-vs-forgekit` | Side-by-side output |
| 6 | `screenshotone-vs-forgekit` | comparison | `/comparisons/screenshotone-vs-forgekit` | Side-by-side output |
| 7 | `browserless-vs-forgekit` | comparison | `/comparisons/browserless-vs-forgekit` | Side-by-side output |
| 8 | `urlbox-vs-forgekit` | comparison | `/comparisons/urlbox-vs-forgekit` | Side-by-side output |
| 9 | `nextjs` | integration | `/integrations/nextjs` | ToolShell + StackBlitz |
| 10 | `vercel-functions` | integration | `/integrations/vercel-functions` | ToolShell + StackBlitz |
| 11 | `fastapi` | integration | `/integrations/fastapi` | ToolShell + StackBlitz |
| 12 | `django` | integration | `/integrations/django` | ToolShell + StackBlitz |
| 13 | `express` | integration | `/integrations/express` | ToolShell + StackBlitz |
| 14 | `langchain` | integration | `/integrations/langchain` | ToolShell (MCP REST) |
| 15 | `vercel-ai-sdk` | integration | `/integrations/vercel-ai-sdk` | ToolShell (MCP REST) |
| 16 | `github-actions` | integration | `/integrations/github-actions` | ToolShell + StackBlitz |
| 17 | `screenshot-api` / `nodejs` | best_api | `/best-api/screenshot-api/nodejs` | Screenshot ToolShell |
| 18 | `screenshot-api` / `python` | best_api | `/best-api/screenshot-api/python` | Screenshot ToolShell |
| 19 | `pdf-api` / `nodejs` | best_api | `/best-api/pdf-api/nodejs` | PDF ToolShell |
| 20 | `qr-code-api` / `nodejs` | best_api | `/best-api/qr-code-api/nodejs` | QR ToolShell |

**P2 reference (not in top-20):** `/tools/screenshot` — already ships full `ToolShellLazy` in [tools/screenshot/page.tsx](../../src/app/tools/screenshot/page.tsx); use as QA baseline.

---

### 2. Per-template ToolShell config (endpoint, fields, asyncJob, renderPreview)

Centralize in `src/lib/pseo/toolshell-config.ts`. All configs use `playgroundHeaders()` (via `ToolShell`) — no API key in browser.

#### Alternative (`screenshot compare`)

```ts
import { ComparisonDemoPreview } from "@/components/pseo/ComparisonDemoPreview";
import { competitorDemoEndpoint } from "@/lib/pseo/templates";
import type { Competitor } from "@/lib/pseo/types";

export function alternativeToolShellProps(competitor: Competitor) {
  const endpoint = competitorDemoEndpoint(competitor); // screenshot | pdf | qr
  const isPdf = endpoint.includes("/pdf");
  return {
    title: "",
    description: "",
    endpoint,
    toolName: `alternative-${competitor.slug}`,
    asyncJob: !endpoint.includes("/qr"),
    defaultBody: isPdf ? { format: "A4" } : { width: 1280, height: 720, waitMs: 1500 },
    fields: isPdf
      ? [{ name: "url", label: "URL", defaultValue: "https://example.com" }]
      : endpoint.includes("/qr")
        ? [{ name: "data", label: "Data", defaultValue: "https://useforgekit.dev" }]
        : [
            { name: "url", label: "URL", defaultValue: "https://example.com" },
            { name: "width", label: "Width", type: "number", defaultValue: "1280" },
          ],
    renderPreview: (result: unknown) => (
      <ComparisonDemoPreview
        forgekitResult={result}
        competitorName={competitor.name}
        competitorStillUrl={`/marketing/benchmarks/${competitor.slug}-still.webp`}
      />
    ),
  };
}
```

#### Comparison (`side-by-side output`)

Same props as alternative; `toolName: \`comparison-${slug}\``. Competitor still only (no live competitor API). Reuse `demoFields()` + `competitorDemoEndpoint()` from [comparisons page](../../src/app/comparisons/[competitor]/page.tsx).

#### Integration (`ToolShell + StackBlitz`)

```ts
export function integrationToolShellProps(slug: string) {
  const screenshotSlugs = new Set([
    "nextjs", "vercel-functions", "fastapi", "django", "express",
    "github-actions", "langchain", "vercel-ai-sdk",
  ]);
  if (!screenshotSlugs.has(slug)) return null;
  return {
    title: "",
    description: "",
    endpoint: "/api/v1/screenshot",
    toolName: `integration-${slug}`,
    asyncJob: true,
    fields: [
      { name: "url", label: "URL", defaultValue: "https://example.com" },
      { name: "width", label: "Width", type: "number", defaultValue: "1280" },
    ],
    renderPreview: (result: unknown) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={String(result)} alt="ForgeKit screenshot" className="mt-4 max-w-full border border-border" />
    ),
  };
}
```

StackBlitz only when `integration.starterRepo` maps via `STARTER_REPO_URLS` in [templates.ts](../../src/lib/pseo/templates.ts).

#### Best-api (`per utility + language`)

Map `utility` → endpoint via `bestApiCodeExample()` paths in [templates.ts](../../src/lib/pseo/templates.ts):

| `utility` | `endpoint` | `method` | `asyncJob` | `fields` |
|-----------|------------|----------|------------|----------|
| `screenshot-api` | `/api/v1/screenshot` | POST | `true` | `url`, `width` (1280) |
| `pdf-api` | `/api/v1/pdf` | POST | `true` | `url`; `defaultBody: { format: "A4" }` |
| `qr-code-api` | `/api/v1/qr` | GET | `false` | `data` (https://useforgekit.dev), `size` (256) |
| `og-image-api` | `/api/v1/og` | GET | `false` | `title`, `description` |

`toolName: \`best-api-${utility}-${language}\``. `renderPreview`: default image branch in `ToolShell` (blob/https) for screenshot/pdf/qr; JSON `<pre>` for og.

---

### 3. Code changes per page template

#### `src/app/alternatives/[competitor]/page.tsx`

```diff
+import { ToolShellLazy } from "@/components/tools/ToolShellLazy";
+import { alternativeToolShellProps, isToolshellEnabled } from "@/lib/pseo/toolshell-config";

 export default async function AlternativePage({ params }: Props) {
   ...
+  const toolShell = isToolshellEnabled("alternative", slug)
+    ? alternativeToolShellProps(competitor)
+    : null;

   return (
     <PageShell
       ...
+      demo={toolShell ? <ToolShellLazy {...toolShell} /> : undefined}
+      ctaSlot={
+        <AlternativeCta
+          competitor={competitor.name}
+          comparisonHref={`/comparisons/${slug}-vs-forgekit`}
+          placement="hero"
+        />
+      }
     >
```

- Keep existing `AlternativeCta` at `placement="post_checklist"` (second CTA).
- Remove planned `LiveApiDemo` from P1-B step 1.14 — superseded by `ToolShellLazy`.

#### `src/app/comparisons/[competitor]/page.tsx`

```diff
-import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
+import { ToolShellLazy } from "@/components/tools/ToolShellLazy";
+import { comparisonToolShellProps, isToolshellEnabled } from "@/lib/pseo/toolshell-config";

       demo={
-        <LiveApiDemo
-          endpoint={demoEndpoint}
-          fields={demoFields(demoEndpoint)}
-          title="Compare output with ForgeKit"
-        />
+        isToolshellEnabled("comparison", slug) ? (
+          <ToolShellLazy {...comparisonToolShellProps(competitor)} />
+        ) : (
+          <LiveApiDemoLazy endpoint={demoEndpoint} fields={demoFields(demoEndpoint)} title="Compare output with ForgeKit" />
+        )
       }
+      ctaSlot={
+        <ComparisonCta
+          competitor={competitor.name}
+          placement="above_fold"
+          migrationHref={`/alternatives/${slug}`}
+        />
+      }
```

- Retain `ComparisonCta placement="below_table"` in body for placement A/B (§7).
- `ThreeWayPage`: no ToolShell (excluded).

#### `src/app/integrations/[tech]/page.tsx`

```diff
+import { ToolShellLazy } from "@/components/tools/ToolShellLazy";
+import { StackBlitzEmbedLazy } from "@/components/pseo/StackBlitzEmbedLazy";
+import { integrationToolShellProps, isToolshellEnabled } from "@/lib/pseo/toolshell-config";

+  const toolShell = isToolshellEnabled("integration", slug)
+    ? integrationToolShellProps(slug)
+    : null;

       <section className="mt-8">
         <h2>Quick start</h2>
         <pre ...>{quickStart}</pre>
       </section>

+      {toolShell && (
+        <section className="mt-8 min-h-[30rem]">
+          <h2>Live API demo</h2>
+          <ToolShellLazy {...toolShell} />
+        </section>
+      )}

       <IntegrationCta ... />

+      {starterUrl && isToolshellEnabled("integration", slug) && (
+        <section className="mt-8 min-h-[28rem]">
+          <h2>Open in StackBlitz</h2>
+          <StackBlitzEmbedLazy
+            githubPath={starterUrl.replace("https://github.com/", "")}
+            file="README.md"
+          />
+        </section>
+      )}
```

#### `src/app/best-api/[utility]/[language]/page.tsx`

```diff
+import { ToolShellLazy } from "@/components/tools/ToolShellLazy";
+import { bestApiToolShellProps, isToolshellEnabled } from "@/lib/pseo/toolshell-config";

+  const toolShell = isToolshellEnabled("best_api", `${utility}/${language}`)
+    ? bestApiToolShellProps(utility, language)
+    : null;

     <PageShell
       ...
+      demo={toolShell ? <ToolShellLazy {...toolShell} /> : undefined}
     >
```

#### `src/components/tools/ToolShellLazy.tsx`

Bump skeleton to match performance budget:

```diff
-        className="tool-workspace min-h-[28rem] animate-pulse ...
+        className="tool-workspace min-h-[30rem] animate-pulse ...
```

(`30rem` ≈ 480px at 16px root.)

#### Feature flag: `isToolshellEnabled()`

```ts
// src/lib/pseo/toolshell-config.ts
const ROLLOUT = new Set(process.env.NEXT_PUBLIC_TOOLSHELL_SLUGS?.split(",") ?? []);

export function isToolshellEnabled(template: string, slug: string): boolean {
  if (process.env.NEXT_PUBLIC_TOOLSHELL_OFF === "1") return false;
  return ROLLOUT.has(`${template}:${slug}`) || ROLLOUT.has("*");
}
```

Deploy P0 with `NEXT_PUBLIC_TOOLSHELL_SLUGS=alternative:puppeteer,...` (comma-separated from §1 table).

---

### 4. Redis rate-limit migration (from in-memory `Map`)

**Problem:** `demoRateLimit` in [middleware.ts](../../src/lib/api/middleware.ts) is a process-local `Map` — ineffective on Vercel serverless (resets per instance, no cross-instance enforcement).

**Replace** `checkDemoRateLimit()` with existing Upstash helper [redis.ts](../../src/lib/rate-limit/redis.ts):

```ts
// src/lib/api/middleware.ts
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";

const DEMO_LIMIT = 10;
const DEMO_WINDOW_SEC = 3600; // 10 req/hr per IP

async function checkDemoRateLimit(request: Request): Promise<boolean> {
  const ip = getClientIp(request);
  const { allowed } = await checkIpRateLimit(
    "playground-demo",
    ip,
    DEMO_LIMIT,
    DEMO_WINDOW_SEC,
  );
  return allowed;
}

// In withApiAuth allowAnonymous branch:
-      const ip =
-        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
-        "unknown";
-      if (checkDemoRateLimit(ip)) {
+      if (await checkDemoRateLimit(request)) {
         auth = await authenticateDemoKey(operation);
       }
```

- **Bucket key:** `rl:playground-demo:{ip}` (via `checkIpRateLimit` prefix).
- **Fallback:** `redis.ts` already falls back to in-memory when `UPSTASH_REDIS_REST_URL` unset — acceptable for local dev only.
- **Prod requirement:** `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` in Vercel env (same vars used by `checkScanRateLimit` in [ssrf.ts](../../src/lib/ssrf.ts)).
- **Response when exceeded:** `401` from `errors.unauthorized()` (current behavior when `auth` null) — optionally upgrade to `429` via `errors.rateLimited()` for clearer UX.

**Demo key watermark:** `FORGEKIT_DEMO_API_KEY` must belong to a **free-tier** account (`ACCOUNT_ENTITLEMENTS.free.watermark === true` in [pricing.ts](../../src/lib/pricing.ts)) so `auth.watermark` flows into `createJob()` → `applyBadgeToPng()` in job worker.

---

### 5. SSRF protection rules for URL param

Enforced server-side in API routes via `assertSafeUrl()` / `resolveSafeUrl()` from [ssrf.ts](../../src/lib/ssrf.ts). ToolShell does **not** bypass these — `playgroundHeaders()` only affects auth, not validation.

| Rule | Implementation |
|------|----------------|
| Scheme allowlist | `http:` and `https:` only (`assertSafeUrl` L84–86) |
| Hostname blocklist | `localhost`, `metadata.google.internal`, `metadata.google` (`BLOCKED_HOSTNAMES`) |
| IP blocklist | Private, loopback, link-local, unique-local, reserved, unspecified, broadcast, CGNAT ranges via `ipaddr.js` (`isBlockedIp`) |
| Cloud metadata IPs | `169.254.169.254`, `168.63.129.16`, `100.100.100.200` |
| DNS rebinding | `resolveSafeAddresses()` before fetch; connection pinning in `safeFetch()` |
| Redirects | Max 3 hops; re-validate each redirect target (`MAX_REDIRECTS`) |
| Timeout | 8s default (`DEFAULT_TIMEOUT_MS`) |

**Routes that must call `assertSafeUrl` on user `url`:** `/api/v1/screenshot`, `/api/v1/pdf`, `/api/v1/link-preview` (already wired). QR `data` field: validate only when value is URL-shaped.

**Playground-specific hardening (add):**

```ts
// src/lib/ssrf.ts — optional demo allowlist
const DEMO_URL_HOST_ALLOWLIST = new Set(["example.com", "example.org", "useforgekit.dev"]);

export function assertDemoPlaygroundUrl(raw: string, isPlayground: boolean): URL {
  const parsed = assertSafeUrl(raw);
  if (isPlayground) {
    const host = parsed.hostname.replace(/^www\./, "");
    if (!DEMO_URL_HOST_ALLOWLIST.has(host)) {
      throw new Error("Demo mode: try example.com or useforgekit.dev");
    }
  }
  return parsed;
}
```

Call from screenshot/pdf handlers when `request.headers.get("x-forgekit-playground") === "1"` and no user API key — limits abuse surface while keeping marketing demos functional.

---

### 6. GA4 events (names + params)

Extend [events.ts](../../src/lib/analytics/events.ts) `GrowthEvent` union:

```ts
| "toolshell_impression"
| "toolshell_run_click"
| "toolshell_run_success"
| "toolshell_run_error"
| "toolshell_result_view"
| "stackblitz_click_to_load"
| "stackblitz_embed_loaded"
```

| Event | When | Params |
|-------|------|--------|
| `toolshell_impression` | `ToolShell` workspace mounts (rollout slugs only) | `tool`, `template`, `slug`, `page_path` |
| `toolshell_run_click` | User clicks "Run API" | `tool`, `endpoint`, `has_api_key` (boolean) |
| `toolshell_run_success` | Result rendered | `tool`, `endpoint`, `latency_ms`, `async_job` |
| `toolshell_run_error` | Catch block / non-OK response | `tool`, `endpoint`, `error_code` |
| `toolshell_result_view` | Preview visible ≥2s (IntersectionObserver) | `tool`, `result_type` (`image` \| `json` \| `job_url`) |
| `share_result_created` | Existing — keep | `tool` (from `createShare()`) |
| `stackblitz_click_to_load` | User clicks "Open in StackBlitz" | `integration_slug`, `starter_repo` |
| `stackblitz_embed_loaded` | iframe `onLoad` | `integration_slug` |

**Funnel joins (P2):** `toolshell_run_success` → `comparison_cta_click` / `alternative_cta_click` → `signup_completed` with shared `slug` + `template` custom dimensions.

Wire via `trackGrowthEvent()` (Vercel Analytics today; mirror to GA4 data layer when P2-A ships).

---

### 7. A/B test setup for CTA placement

**Hypothesis:** Sticky/above-fold CTA + ToolShell increases signup vs below-table-only (P1-A step 1.2).

**Scope:** Top 5 comparison pages by GSC impressions (subset of §1 comparison batch).

**Variants:**

| Variant | `ComparisonCta` placement | ToolShell |
|---------|---------------------------|-----------|
| `control` | `below_table` only (current) | Yes |
| `above_fold` | `ctaSlot` hero + `below_table` | Yes |
| `sticky` | `above_fold` + fixed bottom bar on scroll | Yes |

**Implementation** (extend [ComparisonCta.tsx](../../src/components/pseo/ComparisonCta.tsx) pattern):

```ts
const PLACEMENT_VARIANTS = ["control", "above_fold", "sticky"] as const;

function pickPlacementVariant(): typeof PLACEMENT_VARIANTS[number] {
  const key = "fk_cta_placement_variant";
  const stored = localStorage.getItem(key);
  if (stored && PLACEMENT_VARIANTS.includes(stored as any)) return stored as any;
  const chosen = PLACEMENT_VARIANTS[Math.floor(Math.random() * PLACEMENT_VARIANTS.length)];
  localStorage.setItem(key, chosen);
  return chosen;
}
```

- Render `ctaSlot` only when variant ≠ `control`.
- `sticky`: wrap `PseoCta` in `fixed bottom-0 inset-x-0 z-40 border-t bg-background/95 backdrop-blur`.
- **Sample size:** ≥2,400 visitors/variant (P1-A 1.9) ≈ 7,200 total on top 5 pages.
- **Primary metric:** `comparison_cta_click` / `comparison_cta_view` → `signup_completed` within 7d.
- **Guardrail:** LCP p75 ≤2.5s per variant (CrUX / Vercel Speed Insights).

---

### 8. Rollback procedure (LCP degrades >500ms)

**Trigger:** p75 LCP on ToolShell pages increases >500ms vs 7-day pre-rollout baseline (Vercel Speed Insights or `web-vitals` RUM).

| Step | Action | Owner |
|------|--------|-------|
| 1 | Set `NEXT_PUBLIC_TOOLSHELL_OFF=1` in Vercel → redeploy (<5 min) | Eng |
| 2 | `isToolshellEnabled()` returns false → pages fall back to `LiveApiDemoLazy` (comparisons) or no demo (alternatives/integrations/best-api) | Automatic |
| 3 | Remove `demo` / ToolShell sections from hot paths if fallback insufficient — git revert commit introducing `ToolShellLazy` on affected template | Eng |
| 4 | Log incident in week-N pSEO log; tag pages in `TOOLSHELL_ROLLOUT_SLUGS` | Ops |
| 5 | Diagnose: bundle size (`ANALYZE=true`), defer `ComparisonDemoPreview`, reduce `min-h`, disable StackBlitz | Eng |
| 6 | Re-enable per-slug via `NEXT_PUBLIC_TOOLSHELL_SLUGS` (canary 1 URL) after fix verified | Eng |

**Prevention:** Always ship via `ToolShellLazy` (already `dynamic(..., { ssr: false })`); never import `ToolShell` directly in server components.

---

### 9. StackBlitz embed config (integration pages)

#### Embed component

```tsx
// src/components/pseo/StackBlitzEmbedLazy.tsx
"use client";
import { useState } from "react";
import { trackGrowthEvent } from "@/lib/analytics/events";

export function StackBlitzEmbedLazy({
  githubPath,
  file = "README.md",
  integrationSlug,
}: {
  githubPath: string; // e.g. fulchere/ai-playground/tree/main/starters/forgekit-starter-nextjs
  file?: string;
  integrationSlug: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const embedSrc = loaded
    ? `https://stackblitz.com/github/${githubPath}?embed=1&ctl=1&view=preview&file=${encodeURIComponent(file)}`
    : null;

  if (!loaded) {
    return (
      <button
        type="button"
        className="min-h-[28rem] w-full border border-border bg-card"
        onClick={() => {
          trackGrowthEvent("stackblitz_click_to_load", { integration_slug: integrationSlug });
          setLoaded(true);
        }}
      >
        Open starter in StackBlitz
      </button>
    );
  }

  return (
    <iframe
      title={`ForgeKit ${integrationSlug} starter`}
      src={embedSrc!}
      className="min-h-[28rem] w-full border border-border"
      sandbox="allow-forms allow-modals allow-popups allow-scripts allow-same-origin"
      onLoad={() => trackGrowthEvent("stackblitz_embed_loaded", { integration_slug: integrationSlug })}
    />
  );
}
```

`ctl=1` opens DevTools pane (per P1-C plan). `embed=1` required for iframe.

#### CSP headers

Add route-scoped headers in [next.config.ts](../../next.config.ts) for `/integrations/:path*`:

```ts
{
  source: "/integrations/:path*",
  headers: [
    {
      key: "Content-Security-Policy",
      value: [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' https://stackblitz.com https://*.stackblitz.com",
        "frame-src 'self' https://stackblitz.com https://*.stackblitz.com",
        "connect-src 'self' https://useforgekit.dev https://*.stackblitz.com wss://*.stackblitz.com",
        "img-src 'self' data: blob: https:",
        "style-src 'self' 'unsafe-inline' https://stackblitz.com",
      ].join("; "),
    },
  ],
},
```

Do **not** apply site-wide — docs and dashboard don't need StackBlitz frames.

#### Starter repo structure (existing monorepo)

| `starterRepo` key | Path | StackBlitz `file` | Notes |
|-------------------|------|-------------------|-------|
| `forgekit-starter-nextjs` | `starters/forgekit-starter-nextjs/` | `app/api/screenshot/route.ts` | Next 16 App Router; `.env.example` with `FORGEKIT_API_KEY` |
| `forgekit-starter-express` | `starters/forgekit-starter-express/` | `server.js` | Express 4; port 3000 |
| `forgekit-starter-fastapi` | `starters/forgekit-starter-fastapi/` | `main.py` | Uvicorn entry |
| `forgekit-starter-django` | `starters/forgekit-starter-django/` | `views.py` | Add if missing before rollout |
| `forgekit-starter-rails` | `starters/forgekit-starter-rails/` | `app/controllers/` | Add if missing before rollout |

GitHub path for embed: strip `https://github.com/` from `STARTER_REPO_URLS[integration.starterRepo]` → pass to `StackBlitzEmbedLazy`.

**Pre-launch checklist:**

1. Each starter runs `npm install && npm run dev` (or Python equivalent).
2. README documents `FORGEKIT_API_KEY` — never commit real keys.
3. Starters call production API (`useforgekit.dev`), not localhost worker.
4. Verify iframe loads on preview deploy with CSP header active.

---

### P1-C execution checklist

| Step | Verification |
|------|--------------|
| Ship `toolshell-config.ts` + feature flag | Unit test `isToolshellEnabled` |
| Migrate demo rate limit to Redis | 11th request from same IP → 401/429 in preview |
| P0: 4 alternatives + 4 comparisons | `toolshell_impression` fires in Analytics |
| P1: 8 integrations + 4 best-api | StackBlitz click-to-load; no LCP regression |
| A/B: top 5 comparisons | 3 placement variants; 2,400 visitors/variant |
| Rollback drill | `NEXT_PUBLIC_TOOLSHELL_OFF=1` removes demo in <5 min |

### P1-D — Contextual signup & onboarding

| Step | Action |
|------|--------|
| 1.16 | All commercial CTAs append `?use_case={slug}&page_type={template}&page_key={template}:{slug}` |
| 1.17 | `useAttribution()` hook: URL → `ft_*` cookies (90d) + `lt_*` (30d) |
| 1.18 | Signup contextual banner by template type (integration vs comparison vs alternative) |
| 1.19 | OAuth `state` param carries attribution through GitHub OAuth callback |
| 1.20 | Post-auth routing matrix by `use_case` (see attribution agent report) |
| 1.21 | Skip routing question when `use_case` present |

---

## P2 — Attribution & GEO (Weeks 10–18)

### P2-A — Measurement stack

| Layer | Tool | Setup |
|-------|------|-------|
| Visibility | Otterly Lite ($29/mo, 15 prompts) | Prompts 1–15 from [ai-crawler-geo-checklist.md](../ops/ai-crawler-geo-checklist.md) |
| Traffic | GA4 native AI Assistant channel + custom regex channel **above** Referral | `chatgpt.com\|perplexity.ai\|claude.ai\|...` |
| Conversion | HDYHAU survey on first dashboard visit | Required dropdown, skippable; include AI options |
| Revenue | Stripe `subscription_data.metadata` + `profiles` attribution columns | `ft_use_case`, `ft_page_type`, `ft_page_key`, `sra_channel` |
| Template ROI | `/dashboard/pseo` monetization tab | GSC impressions → sessions → signups → paid by template |

**GA4 custom dimensions:** `pseo_template`, `use_case`, `first_touch_source`

**Targets:**
- AI-attributed signups: 5–15% of new paid (90 days post-50% gate)
- Otterly Brand Coverage: 10% at 30d → 25% at 90d
- Branded search impressions: +10% at 30d → +25% at 90d

---

## P2 Refinement: Attribution Pipeline Specification

**Scope:** P1-D (contextual signup) + P2-A (measurement stack). Builds on existing `fk_vid` visitor tracking (`src/lib/analytics/visits.ts`), `site_visits` table, and `profiles.visitor_id` linkage in `src/app/auth/callback/route.ts`.

**Next.js 16 note:** Edge request handling lives in `src/proxy.ts` (renamed from `middleware.ts`). All references to "middleware" below mean `src/proxy.ts`.

### Architecture overview

```
pSEO landing (/alternatives/puppeteer)
  → proxy.ts sets ft_* + lt_* cookies (write-once / rolling)
  → VisitTracker → site_visits (path, referrer, visitor_id)
  → CTA → /signup?use_case=puppeteer&page_type=alternative&page_key=alternative:puppeteer
  → useAttribution() reinforces cookies client-side
  → OAuth / magic-link → auth/callback persists ft_* → profiles (write-once)
  → Dashboard HDYHAU survey → profiles.sra_channel
  → Stripe checkout reads profiles → session.metadata + payment_intent_data.metadata
  → webhook → credit_purchases (attribution snapshot in metadata jsonb)
  → /dashboard/pseo monetization tab (GSC → visits → signups → paid by template)
```

---

### 1. Supabase migration — `profiles` attribution columns

**File:** `supabase/migrations/20260903000000_attribution_pipeline.sql`

```sql
-- First-touch + last-touch pSEO attribution + self-reported acquisition (HDYHAU)

alter table public.profiles
  add column if not exists ft_use_case text,
  add column if not exists ft_page_type text,
  add column if not exists ft_page_key text,
  add column if not exists ft_landing_path text,
  add column if not exists ft_attributed_at timestamptz,
  add column if not exists lt_use_case text,
  add column if not exists lt_page_type text,
  add column if not exists lt_page_key text,
  add column if not exists lt_landing_path text,
  add column if not exists lt_attributed_at timestamptz,
  add column if not exists sra_channel text,
  add column if not exists sra_channel_detail text,
  add column if not exists hdyhau_submitted_at timestamptz,
  add column if not exists hdyhau_skipped_at timestamptz;

-- Enforce page_key format: {template}:{slug}
alter table public.profiles
  add constraint profiles_ft_page_key_format_chk
    check (ft_page_key is null or ft_page_key ~ '^(alternative|comparison|integration|best_api|workflow|screenshot|pdf|qr|utility):[a-z0-9-]+$'),
  add constraint profiles_lt_page_key_format_chk
    check (lt_page_key is null or lt_page_key ~ '^(alternative|comparison|integration|best_api|workflow|screenshot|pdf|qr|utility):[a-z0-9-]+$');

create index if not exists profiles_ft_page_type_idx
  on public.profiles (ft_page_type, created_at desc)
  where ft_page_type is not null;

create index if not exists profiles_ft_page_key_idx
  on public.profiles (ft_page_key)
  where ft_page_key is not null;

create index if not exists profiles_sra_channel_idx
  on public.profiles (sra_channel, created_at desc)
  where sra_channel is not null;

-- Snapshot attribution on purchase for immutable revenue reporting
alter table public.credit_purchases
  add column if not exists attribution jsonb not null default '{}';

-- Extend protect_billing_columns() to block user self-service on attribution fields
-- (users update sra_* only via POST /api/dashboard/hdyhau with service-role write)
```

**Column semantics**

| Column | Source | Write policy |
|--------|--------|--------------|
| `ft_*` | First qualifying pSEO/doc page view or signup URL params | Write-once at signup (`auth/callback`); never overwritten |
| `lt_*` | Most recent qualifying page before signup | Updated on each qualifying view until signup; frozen at signup |
| `sra_channel` | HDYHAU dropdown | User via survey API; skippable |
| `credit_purchases.attribution` | Copy of `profiles.ft_*` + `sra_channel` at checkout | Set once in webhook |

**New RPC for monetization tab** (add to same migration):

```sql
create or replace function public.pseo_monetization_funnel(p_days int)
returns table (
  page_type text,
  page_key text,
  gsc_impressions bigint,
  site_sessions bigint,
  signups bigint,
  first_purchases bigint,
  revenue_usd_cents bigint
)
language sql stable security definer set search_path = public
as $$
  with gsc as (
    select
      case
        when page_path like '/alternatives/%' then 'alternative'
        when page_path like '/comparisons/%' then 'comparison'
        when page_path like '/integrations/%' then 'integration'
        when page_path like '/best-api/%' then 'best_api'
        when page_path like '/workflows/%' then 'workflow'
        else 'other'
      end as page_type,
      case
        when page_path like '/alternatives/%' then
          'alternative:' || split_part(trim(both '/' from page_path), '/', 2)
        when page_path like '/comparisons/%' then
          'comparison:' || regexp_replace(split_part(trim(both '/' from page_path), '/', 2), '-vs-forgekit$', '')
        when page_path like '/integrations/%' then
          'integration:' || split_part(trim(both '/' from page_path), '/', 2)
        when page_path like '/best-api/%' then
          'best_api:' || split_part(trim(both '/' from page_path), '/', 2)
        else null
      end as page_key,
      sum(impressions)::bigint as impressions
    from public.gsc_page_metrics
    where p_days = 0 or metric_date >= current_date - p_days
    group by 1, 2
  ),
  visits as (
    select
      p.ft_page_type as page_type,
      p.ft_page_key as page_key,
      count(distinct v.visitor_id)::bigint as sessions
    from public.site_visits v
    join public.profiles p on p.visitor_id = v.visitor_id
    where p.ft_page_key is not null
      and (p_days = 0 or v.created_at >= now() - (p_days || ' days')::interval)
    group by 1, 2
  ),
  signups as (
    select ft_page_type as page_type, ft_page_key as page_key, count(*)::bigint as signups
    from public.profiles
    where ft_page_key is not null
      and (p_days = 0 or created_at >= now() - (p_days || ' days')::interval)
    group by 1, 2
  ),
  paid as (
    select
      p.ft_page_type as page_type,
      p.ft_page_key as page_key,
      count(distinct cp.user_id)::bigint as first_purchases,
      sum(cp.amount_usd_cents)::bigint as revenue_usd_cents
    from public.credit_purchases cp
    join public.profiles p on p.id = cp.user_id
    where cp.status = 'completed'
      and p.ft_page_key is not null
      and (p_days = 0 or cp.created_at >= now() - (p_days || ' days')::interval)
    group by 1, 2
  )
  select
    coalesce(g.page_type, v.page_type, s.page_type, pd.page_type) as page_type,
    coalesce(g.page_key, v.page_key, s.page_key, pd.page_key) as page_key,
    coalesce(g.impressions, 0) as gsc_impressions,
    coalesce(v.sessions, 0) as site_sessions,
    coalesce(s.signups, 0) as signups,
    coalesce(pd.first_purchases, 0) as first_purchases,
    coalesce(pd.revenue_usd_cents, 0) as revenue_usd_cents
  from gsc g
  full outer join visits v using (page_type, page_key)
  full outer join signups s using (page_type, page_key)
  full outer join paid pd using (page_type, page_key)
  where coalesce(g.page_key, v.page_key, s.page_key, pd.page_key) is not null
  order by gsc_impressions desc nulls last;
$$;

grant execute on function public.pseo_monetization_funnel(int) to service_role;
```

---

### 2. Edge attribution — `src/proxy.ts` (+ `src/lib/attribution/`)

**New files:**
- `src/lib/attribution/constants.ts` — cookie names, max ages
- `src/lib/attribution/detect.ts` — pathname → `{ pageType, pageKey, useCase, landingPath }`
- `src/lib/attribution/cookies.ts` — parse/set helpers

**Cookie contract**

| Cookie | Max-Age | Write rule | Example value |
|--------|---------|------------|---------------|
| `fk_ft_uc` | 90d | Write-once (skip if present) | `puppeteer` |
| `fk_ft_pt` | 90d | Write-once | `alternative` |
| `fk_ft_pk` | 90d | Write-once | `alternative:puppeteer` |
| `fk_ft_lp` | 90d | Write-once | `/alternatives/puppeteer` |
| `fk_lt_uc` | 30d | Overwrite on each qualifying hit | `puppeteer` |
| `fk_lt_pt` | 30d | Overwrite | `alternative` |
| `fk_lt_pk` | 30d | Overwrite | `alternative:puppeteer` |
| `fk_lt_lp` | 30d | Overwrite | `/alternatives/puppeteer` |

All cookies: `httpOnly: true`, `sameSite: 'lax'`, `path: '/'`, `secure` in production (mirror `visitorCookieOptions()` in `src/lib/analytics/visits.ts`).

**URL param precedence:** Query params `use_case`, `page_type`, `page_key` override pathname inference when present (P1-D CTA contract).

**Template detection** (`detect.ts`):

```typescript
const TEMPLATE_PREFIXES = [
  { prefix: "/alternatives/", pageType: "alternative" as const },
  { prefix: "/comparisons/", pageType: "comparison" as const },
  { prefix: "/integrations/", pageType: "integration" as const },
  { prefix: "/best-api/", pageType: "best_api" as const },
  { prefix: "/workflows/", pageType: "workflow" as const },
  { prefix: "/screenshots/", pageType: "screenshot" as const },
  { prefix: "/pdf/", pageType: "pdf" as const },
  { prefix: "/qr-codes/", pageType: "qr" as const },
  { prefix: "/tools/", pageType: "utility" as const },
] as const;

// comparison slug: puppeteer-vs-forgekit → comparison:puppeteer
// alternative slug: puppeteer → alternative:puppeteer
```

**`withAttributionCookies()` in `src/proxy.ts`** — call on every HTML response (alongside existing `withVisitorCookie`):

```typescript
function withAttributionCookies(
  request: NextRequest,
  response: NextResponse,
): NextResponse {
  const { searchParams, pathname } = request.nextUrl;

  const fromQuery = parseAttributionQuery(searchParams); // use_case, page_type, page_key
  const fromPath = detectAttributionFromPath(pathname);
  const hit = fromQuery ?? fromPath;
  if (!hit) return response;

  const ftExists = Boolean(request.cookies.get(FT_PAGE_KEY_COOKIE)?.value);
  if (!ftExists) {
    setFirstTouchCookies(response, hit);
  }
  setLastTouchCookies(response, hit); // always refresh lt_*
  return response;
}
```

Wire into existing `proxy()` return paths (lines 106–186 in `src/proxy.ts`) by wrapping `withVisitorCookie(request, withAttributionCookies(request, response))`.

**Client hook** (`src/hooks/useAttribution.ts`): On mount, read `window.location.search`; if params present, `POST /api/analytics/attribution` to set cookies for SPA navigations that bypass proxy on client-only route changes. Also used by `SignupForm` to show contextual banner.

---

### 3. OAuth callback — persist attribution at signup

**File:** `src/app/auth/callback/route.ts`

Attribution persistence belongs in the existing `isNewUser` block (lines 123–285), alongside `visitor_id` linkage (lines 106–112). Add after `profileUpdate` construction:

```typescript
import {
  parseAttributionCookies,
  profileAttributionFromCookies,
} from "@/lib/attribution/cookies";

// Inside isNewUser block, after visitor_id update:
const attr = parseAttributionCookies(cookieStore);
const attrFields = profileAttributionFromCookies(attr);

if (Object.keys(attrFields).length > 0) {
  await service
    .from("profiles")
    .update(attrFields)
    .eq("id", userId)
    .is("ft_page_key", null); // write-once guard
}
```

**Also read signup URL params** (magic-link users may land with `?use_case=…` on `/auth/callback?next=/dashboard&…`): merge query params from `next` redirect URL if cookies absent.

**GitHub OAuth state:** Primary transport is cookies (already sent to callback). Secondary: encode attribution into `next` param at signup — update `src/lib/auth/github-oauth.ts`:

```typescript
// signInWithGitHub(nextPath) — append attribution query to nextPath if present in window.location
const nextWithAttr = appendAttributionToPath(nextPath, window.location.search);
redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(nextWithAttr)}`
```

No Supabase `state` override needed; cookies + `next` URL cover cross-tab edge cases.

**Post-auth routing matrix** (P1-D step 1.20): After trust check, if `ft_page_type === 'alternative'` and `ft_use_case` matches a competitor slug, redirect to `/dashboard?welcome=1&focus=migration` instead of generic welcome. Implement in callback destination builder (line 298).

---

### 4. Stripe checkout metadata extension

**File:** `src/app/api/stripe/checkout/route.ts`

Extend profile select (line 43) and metadata blocks:

```typescript
const { data: profile } = await supabase
  .from("profiles")
  .select(
    "stripe_customer_id, ft_use_case, ft_page_type, ft_page_key, sra_channel, visitor_id",
  )
  .eq("id", user.id)
  .single();

const attributionMeta = {
  ft_use_case: profile?.ft_use_case ?? "",
  ft_page_type: profile?.ft_page_type ?? "",
  ft_page_key: profile?.ft_page_key ?? "",
  sra_channel: profile?.sra_channel ?? "",
  visitor_id: profile?.visitor_id ?? "",
};

const checkoutSession = await stripe.checkout.sessions.create({
  // ...
  metadata: {
    pack_id: packId,
    credits: String(pack.credits),
    supabase_user_id: user.id,
    ...attributionMeta,
  },
  payment_intent_data: {
    setup_future_usage: "off_session",
    metadata: {
      pack_id: packId,
      credits: String(pack.credits),
      supabase_user_id: user.id,
      type: "purchase",
      ...attributionMeta,
    },
  },
});
```

**Webhook changes** — `src/app/api/stripe/webhook/route.ts`, `checkout.session.completed` case (line 50):

```typescript
const attribution = {
  ft_use_case: session.metadata?.ft_use_case || null,
  ft_page_type: session.metadata?.ft_page_type || null,
  ft_page_key: session.metadata?.ft_page_key || null,
  sra_channel: session.metadata?.sra_channel || null,
};

await grantPackCredits({ /* existing args */ });

// After grantPackCredits, snapshot attribution on purchase row:
await supabase
  .from("credit_purchases")
  .update({ attribution })
  .eq("stripe_checkout_session_id", session.id);
```

**Auto-refill** (`src/lib/stripe/auto-refill.ts` line 44): Copy `ft_page_key` + `sra_channel` from profile into PI metadata for downstream Stripe reporting.

**Client event:** Add `trackGrowthEvent("upgrade_started", { pack_id, ft_page_key })` in `CreditPackGrid` click handler (`src/components/pricing/CreditPackGrid.tsx`).

---

### 5. HDYHAU survey component

**New files:**
- `src/components/dashboard/HdyhauSurvey.tsx`
- `src/app/api/dashboard/hdyhau/route.ts`

**Placement in onboarding flow** (`src/app/dashboard/page.tsx`):

```
Auth callback → /dashboard?welcome=1
  → HdyhauSurvey (if profiles.hdyhau_submitted_at IS NULL AND hdyhau_skipped_at IS NULL)
  → WelcomePanel (existing, lines 45–92)
  → CreditPackGrid / billing
```

Show survey **before** `WelcomePanel` on first trusted signup. Do not block API key display if user skips — survey is modal overlay, not gate.

**Exact questions:**

1. **Primary (required to submit, skippable overall):**  
   *"How did you first hear about ForgeKit?"*  
   Dropdown options:
   - `google_search` — Google search
   - `ai_assistant` — ChatGPT / Claude / Perplexity / other AI
   - `github` — GitHub
   - `dev_community` — DEV.to / Hacker News / Reddit
   - `friend_referral` — Friend or colleague
   - `docs_playground` — ForgeKit docs or playground
   - `comparison_page` — Comparison or alternative page
   - `other` — Other

2. **Conditional follow-up (shown when `ai_assistant` or `other`):**  
   *"Which one?"* — free-text, max 120 chars → `sra_channel_detail`

**Skip:** "Skip for now" sets `hdyhau_skipped_at`; re-prompt after 7 days max once.

**API:** `POST /api/dashboard/hdyhau` `{ channel: string, detail?: string }` → updates `profiles.sra_channel`, `sra_channel_detail`, `hdyhau_submitted_at`. Fires `trackGrowthEvent("hdyhau_submitted", { channel })`.

---

### 6. GA4 custom dimensions + GTM / dataLayer events

**Current state:** Only Vercel Analytics (`src/app/layout.tsx` line 70, `src/lib/analytics/events.ts`). GA4/GTM not installed.

**Install path:**

| File | Change |
|------|--------|
| `src/components/analytics/GoogleTagManager.tsx` | GTM snippet + Consent Mode v2 defaults (see §8) |
| `src/lib/analytics/gtag.ts` | `pushDataLayer()`, `setUserProperties()` |
| `src/lib/analytics/events.ts` | Dual-write: Vercel `track()` + `dataLayer.push` when consent granted |

**GA4 custom dimensions** (register in GA4 Admin → Custom definitions):

| Dimension | Scope | Parameter | Source |
|-----------|-------|-----------|--------|
| `pseo_template` | User | `ft_page_type` | profiles / cookies |
| `use_case` | User | `ft_use_case` | profiles / cookies |
| `first_touch_source` | User | `sra_channel` or `ft_page_key` | HDYHAU or first-touch |

**GA4 channel group** (P2-A): Create **AI Assistants** custom channel group (priority above Referral):

```
Source matches regex: chatgpt\.com|perplexity\.ai|claude\.ai|you\.com|phind\.com|poe\.com|copilot\.microsoft\.com
```

**dataLayer events** (push from client after consent):

| Event | When | Properties |
|-------|------|------------|
| `pseo_page_view` | Qualifying pSEO page mount | `page_type`, `page_key`, `use_case` |
| `signup_started` | Signup form submit / GitHub click | `page_type`, `page_key`, `method` |
| `signup_completed` | `WelcomePanel` mount (existing) | + `ft_page_key`, `sra_channel` |
| `first_api_call` | Usage header shows first call | `operation`, `ft_page_key` |
| `begin_checkout` | Credit pack click | `pack_id`, `value`, `currency` |
| `purchase` | `?checkout=success` on dashboard | `pack_id`, `transaction_id`, `ft_page_key` |

```typescript
// src/lib/analytics/gtag.ts
export function pushDataLayer(event: string, params: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}
```

---

### 7. `/dashboard/pseo` monetization tab

**Files to modify:**
- `src/app/dashboard/(admin)/pseo/page.tsx` — add tab switcher: **Ops** | **Monetization**
- `src/components/dashboard/PseoMonetizationTab.tsx` — new
- `src/lib/pseo/monetization-stats.ts` — RPC wrapper
- `src/app/api/admin/pseo/monetization/route.ts` — admin API (mirror `src/app/api/admin/growth/route.ts` pattern)

**Summary cards (top row):**

| Card | SQL source |
|------|------------|
| Commercial GSC impressions (28d) | `sum(gsc_impressions)` from `pseo_monetization_funnel(28)` |
| Attributed signups (28d) | `sum(signups)` where `ft_page_key is not null` |
| Attributed paid (28d) | `sum(first_purchases)` |
| Blended visitor→paid | `sum(first_purchases) / sum(site_sessions)` |

**Table columns:**

| Column | Description |
|--------|-------------|
| Template | `page_type` (alternative, comparison, …) |
| Page key | `page_key` (e.g. `alternative:puppeteer`) |
| GSC impressions | 28d from `gsc_page_metrics` |
| Sessions | Distinct `visitor_id` on attributed paths |
| Signups | `profiles` with matching `ft_page_key` |
| Paid | Completed `credit_purchases` |
| Revenue | Sum `amount_usd_cents` / 100 |
| Signup rate | signups / sessions |
| Paid rate | paid / sessions |

**Charts (recharts, follow `PseoGscChartsLazy` pattern):**

1. **Stacked bar** — signups vs paid by `page_type` (28d)
2. **Line** — weekly attributed revenue from `credit_purchases.attribution->>'ft_page_key'`
3. **Funnel** — impressions → sessions → signups → paid (totals)

**SRA breakdown table:** `GROUP BY sra_channel` on profiles with `ft_page_key IS NOT NULL`.

---

### 8. Privacy / consent — Consent Mode v2 integration

**Current state:** No cookie banner; Vercel Analytics is cookieless. GA4/GTM requires consent in EU/UK/CA.

**New files:**
- `src/components/analytics/CookieConsent.tsx`
- `src/lib/analytics/consent.ts`

**Integration points:**

| Location | Behavior |
|----------|----------|
| `src/app/layout.tsx` | Load GTM with **default denied** Consent Mode v2 before any GA tags |
| `CookieConsent.tsx` | Banner on first visit; stores `fk_consent` cookie (`analytics: granted/denied`) |
| `src/lib/analytics/consent.ts` | `hasAnalyticsConsent()`, `updateConsent()` → `gtag('consent', 'update', …)` |
| `src/lib/analytics/events.ts` | `trackGrowthEvent` checks consent before `dataLayer.push`; always fires Vercel Analytics |
| `src/components/analytics/VisitTracker.tsx` | Unchanged (first-party, no third-party cookies) |
| `src/proxy.ts` attribution cookies | First-party product analytics — no consent required; document in `/privacy` |
| `src/app/api/analytics/visit/route.ts` | No change (server-side first-party) |

**Consent Mode v2 defaults** (in GTM container or inline before GTM):

```javascript
gtag('consent', 'default', {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  wait_for_update: 500,
});
```

**Privacy policy update:** `src/app/privacy/page.tsx` — add section on first-party attribution cookies (`fk_ft_*`, `fk_lt_*`) vs optional GA4.

---

### 9. End-to-end test scenario

**Fixture:** `/alternatives/puppeteer` (slug exists in `data/pseo/competitors.json`)

| Step | Action | Expected |
|------|--------|----------|
| 1 | Incognito → `GET /alternatives/puppeteer` | Cookies: `fk_ft_pk=alternative:puppeteer`, `fk_lt_pk=alternative:puppeteer`, `fk_vid` set |
| 2 | Verify `site_visits` | Row: `path=/alternatives/puppeteer`, `visitor_id` matches `fk_vid` |
| 3 | Click CTA → `/signup?use_case=puppeteer&page_type=alternative&page_key=alternative:puppeteer&ref=alternative` | Contextual banner shows migration copy |
| 4 | Sign up via GitHub OAuth | Redirect `/dashboard?welcome=1` |
| 5 | Query `profiles` for new user | `ft_page_key='alternative:puppeteer'`, `ft_page_type='alternative'`, `ft_use_case='puppeteer'`, `visitor_id` linked |
| 6 | Complete HDYHAU (select `comparison_page`) | `sra_channel='comparison_page'`, `hdyhau_submitted_at` set |
| 7 | Make first API call | `trackGrowthEvent('first_api_call')` + dataLayer `first_api_call` |
| 8 | Buy `$10` medium pack from dashboard | Checkout session created |
| 9 | Stripe Dashboard → Payment → Metadata | `ft_page_key=alternative:puppeteer`, `ft_page_type=alternative`, `sra_channel=comparison_page`, `supabase_user_id=<uuid>` |
| 10 | Webhook fires `checkout.session.completed` | `credit_purchases.attribution` JSON matches; `account_type='paid'` |
| 11 | `/dashboard/pseo` → Monetization tab | Row `alternative:puppeteer` shows signups ≥1, paid ≥1 |

**Automated smoke** (add to `scripts/test-attribution.mjs`):

```bash
# 1. Set cookies via curl
curl -c /tmp/fk.jar https://useforgekit.dev/alternatives/puppeteer
# 2. Assert Set-Cookie headers contain fk_ft_pk
# 3. npm run auth:test with attribution cookie jar
# 4. stripe trigger checkout.session.completed --add checkout_session:metadata.ft_page_key=alternative:puppeteer
```

**Manual Stripe verify:**

```bash
stripe checkout sessions list --limit 1 | jq '.data[0].metadata'
```

---

### Engineering file map (attribution)

| Workstream | Key files |
|------------|-----------|
| Migration | `supabase/migrations/20260903000000_attribution_pipeline.sql` |
| Edge cookies | `src/proxy.ts`, `src/lib/attribution/*` |
| Client hook | `src/hooks/useAttribution.ts`, `src/app/api/analytics/attribution/route.ts` |
| Signup | `src/app/signup/SignupForm.tsx`, `src/components/pseo/*Cta.tsx` (P1-D query params) |
| OAuth persist | `src/app/auth/callback/route.ts` |
| HDYHAU | `src/components/dashboard/HdyhauSurvey.tsx`, `src/app/api/dashboard/hdyhau/route.ts` |
| Stripe | `src/app/api/stripe/checkout/route.ts`, `src/app/api/stripe/webhook/route.ts` |
| GA4/GTM | `src/components/analytics/GoogleTagManager.tsx`, `src/lib/analytics/gtag.ts` |
| Consent | `src/components/analytics/CookieConsent.tsx`, `src/lib/analytics/consent.ts` |
| Dashboard | `src/app/dashboard/(admin)/pseo/page.tsx`, `PseoMonetizationTab.tsx` |
| Events | `src/lib/analytics/events.ts` (extend `GrowthEvent` union) |

### P2-B — GEO content retrofit

| Step | Action |
|------|--------|
| 2.1 | FAQPage JSON-LD on all 24 comparison + alternative pages (data in `competitors.json`) |
| 2.2 | Answer capsule (40–80 words) above fold on each comparison |
| 2.3 | Live benchmark tables with "Last verified: YYYY-MM-DD" |
| 2.4 | TL;DR verdict box at top of comparisons |
| 2.5 | Publish `/llms.txt` indexing commercial pages + MCP + OpenAPI |
| 2.6 | Deploy AI crawler allowlist in `robots.ts` (search bots allowed, training bots per policy) |
| 2.7 | Organization + Product schema site-wide |

**GEO content format (citable page template):** answer capsule → TL;DR table → benchmark table (HTML `<table>`) → feature table → honest trade-offs → migration steps → FAQ (visible + schema) → sources.

---

## P3 — Corpus expansion (post-≥50% indexation gate)

**Cadence:** 25/day commercial only (pilot gate 50–70%); never resume screenshot/qr bulk

### P3-A — Comparisons & alternatives (12 → 50+ each)

| Step | Action |
|------|--------|
| 3.1 | Expand competitor dataset in `data/pseo/competitors.json` with live benchmark snapshots |
| 3.2 | Publish gate: slug-specific code, ≥8 data points, ≥60% unique vs siblings |
| 3.3 | Staged batches: 20–30 pages → wait 2 weeks → verify index rate holding |
| 3.4 | Three-way comparisons for top competitor pairs |

**Priority competitors:** Puppeteer, Browserless, ScreenshotOne, Urlbox, ApiFlash, Microlink, Playwright, wkhtmltopdf

### P3-B — Integrations enrich then expand (100 → 140)

**Do NOT expand past 200 until impression index ≥50% and publish gates pass programmatically.**

| Step | Action |
|------|--------|
| 3.5 | Expand `integrationQuickStart()` to all 100 slugs (currently ~6 have specific code) |
| 3.6 | Convert `integrationPatterns()` bullets → full `CodeBlock` examples |
| 3.7 | StackBlitz embed on top 20 integrations (`clickToLoad: true`) |
| 3.8 | Add MCP client pages: cursor, claude-code, windsurf, cline, vscode-copilot (5 new) |
| 3.9 | Add capability pages: mcp-screenshot, mcp-pdf, mcp-x402 (3 new) |
| 3.10 | Selective expansion: +8 AI agents, +12 CMS/platforms, +6 monitoring (post-enrichment) |

### P3-C — Workflows scale (3 → 50)

**Highest monetization gap** — Zapier Tier 3, rare in API tools.

| Step | Action |
|------|--------|
| 3.11 | Add `workflowExample(slug)` with full Node + Python per workflow |
| 3.12 | Architecture diagram: trigger → ForgeKit → destination |
| 3.13 | Link each workflow → 2 integrations + 1 utility hub |
| 3.14 | Priority 20 slugs: `screenshot-to-slack`, `screenshot-to-email`, `pdf-to-email`, `screenshot-mcp-agent`, etc. |

### P3-D — Migration guides (5 canonical hubs)

| Priority | Guide | URL |
|----------|-------|-----|
| P0 | Puppeteer → ForgeKit | `/guides/migrate-from-puppeteer` |
| P0 | wkhtmltopdf → ForgeKit PDF | `/guides/migrate-from-wkhtmltopdf` |
| P1 | Browserless → ForgeKit | `/guides/migrate-from-browserless` |
| P1 | Playwright → ForgeKit | `/guides/migrate-from-playwright` |
| P2 | ScreenshotOne → ForgeKit | `/guides/migrate-from-screenshotone` |

Each guide: decision tree → parameter mapping table → 3 before/after code patterns → Dockerfile diff → phased cutover → FAQPage schema → cross-links to alternatives/comparisons/integrations.

Syndicate condensed versions to DEV.to with `canonical_url` pointing home.

### P3-E — Benchmark automation (replace jitter)

| Step | Action |
|------|--------|
| 3.15 | GitHub Actions weekly: `screenshot-benchmark` against frozen URL corpus |
| 3.16 | Monthly promote: aggregate medians → `competitors.json` + `page_data_points` |
| 3.17 | `BenchmarkTable` component on comparison pages |
| 3.18 | `Dataset` JSON-LD per comparison page |
| 3.19 | Publish `/benchmarks/methodology` + promote OSS repo |
| 3.20 | Statistics prose above tables (GEO Statistics Addition tactic) |

## P3-E Refinement: Benchmark CI Pipeline Specification

**Problem:** `scripts/pseo/refresh-benchmarks.mjs` and `GET /api/cron/pseo-refresh` both apply `Math.random()` jitter to `api_response_ms`. That fabricates performance claims on 12 comparison pages — FTC substantiation risk (see P0 step 0.20). **Stop jitter immediately;** wire real CI measurements on a weekly cadence.

**Architecture:**

```
Weekly GHA (bench)  →  data/benchmark/runs/YYYY-Www.json   (raw artifacts, never auto-committed to competitors.json)
Monthly GHA (promote) → competitors.json + pseo:seed      (human-reviewable PR)
Comparison pages    →  BenchmarkTable + benchmarkDatasetSchema()
Vercel cron         →  sync page_data_points from promoted snapshot only (no jitter)
```

---

### 1. Immediate action — disable jitter without breaking pages

**Principle:** Never show fabricated latency. Show **"Pending measurement"** until CI data is promoted. Keep boolean/feature rows unchanged.

#### 1a. `scripts/pseo/refresh-benchmarks.mjs` (replace entire file)

Remove jitter. Script becomes a **no-op guard** until promote pipeline ships, or a **promote-only** entry point:

```js
#!/usr/bin/env node
/** Benchmark corpus maintenance — NO jitter. Use promote-benchmarks.mjs for CI data. */
import { readFileSync, writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const path = join(__dirname, "../../data/pseo/competitors.json");
const competitors = JSON.parse(readFileSync(path, "utf8"));

let touched = 0;
for (const c of competitors) {
  // Clear stale synthetic latency; preserve last promoted snapshot if present
  if (!c.benchmarkSnapshot?.measuredAt) {
    c.benchmarkSnapshot = { status: "pending", provider: c.slug };
    if (c.featureMatrix?.api_response_ms != null) {
      delete c.featureMatrix.api_response_ms; // remove unverifiable number
      touched++;
    }
  }
  // Do NOT bump lastVerified — only promote script may update that
}

writeFileSync(path, JSON.stringify(competitors, null, 2) + "\n");
console.log(`Benchmark guard: ${touched} competitors marked pending (no jitter applied)`);
```

**Also:** Remove the monthly benchmark step from `.github/workflows/pseo-refresh.yml` (see §2). Until promote ships, the workflow must not call `pseo:refresh-benchmarks`.

#### 1b. `src/app/api/cron/pseo-refresh/route.ts`

Replace jitter loop with **read-only sync** from promoted `competitors.json` (via Supabase `competitors` table after `pseo:seed`), or skip entirely:

```ts
// DELETE lines 32–44 (jitter loop)

// REPLACE with:
return NextResponse.json({
  ok: true,
  skipped: "benchmark_jitter_disabled",
  note: "Benchmark values sync via pseo:seed after monthly promote PR merges. No synthetic updates.",
});
```

Optional follow-up (post-promote): query `competitors` table for `benchmark_snapshot` JSONB and upsert matching `page_data_points` rows — still **no random mutation**.

#### 1c. `src/lib/pseo/templates.ts` — `comparisonTableRows()` + `forgekitFeatureRow()`

```ts
function formatLatencyMs(
  ms: number | null | undefined,
  snapshot?: BenchmarkSnapshot,
): string {
  if (snapshot?.status === "pending" || ms == null) return "Pending measurement";
  return `${ms}ms`;
}

export function forgekitFeatureRow(): CompetitorFeatureMatrix {
  const fk = getForgekitBenchmark(); // reads data/benchmark/forgekit-latest.json or env fallback
  return {
    managed_infrastructure: true,
    api_response_ms: fk?.p50Ms ?? null,
    // ...unchanged booleans
  };
}

export function comparisonTableRows(competitor: Competitor) {
  const fk = forgekitFeatureRow();
  const cm = competitor.featureMatrix;
  const snap = competitor.benchmarkSnapshot;
  return [
    // ...boolean rows unchanged
    {
      feature: "P50 response time (CI corpus)",
      forgekit: formatLatencyMs(fk.api_response_ms as number | null, fk.benchmarkSnapshot),
      competitor: formatLatencyMs(cm.api_response_ms as number | null, snap),
      pending: snap?.status === "pending" || fk.api_response_ms == null,
    },
    // rename old "Avg response time (catalog)" row — remove it
  ];
}
```

#### 1d. `src/app/comparisons/[competitor]/page.tsx`

- Pass `competitor.benchmarkSnapshot` and `competitor.lastVerified` into `<BenchmarkTable>` (§6).
- When `benchmarkSnapshot?.status === "pending"`, set `PageShell` `lastVerified` to **omit** or show `FreshnessBadge` with label **"Benchmark pending"** and no date.
- Add methodology disclaimer footer: *"Latency figures measured via [open-source harness](https://github.com/forgekit/ai-playground/tree/main/packages/screenshot-benchmark) on a frozen URL corpus. Last promoted: {date}."*

#### 1e. `data/pseo/competitors.json` (one-time migration)

For each competitor, add:

```json
"benchmarkSnapshot": { "status": "pending", "provider": "puppeteer" }
```

Delete `featureMatrix.api_response_ms` until first promote. **Do not** delete other `featureMatrix` keys — pages still render feature/pricing tables.

---

### 2. GitHub Actions workflow YAML (complete)

Create `.github/workflows/benchmark-ci.yml`:

```yaml
name: Screenshot benchmark CI

on:
  schedule:
    - cron: "0 8 * * 1" # Monday 08:00 UTC (weekly)
  workflow_dispatch:
    inputs:
      corpus_version:
        description: "Corpus file version (e.g. v1)"
        default: "v1"
        type: string
      runs_per_url:
        description: "Runs per URL per provider"
        default: "3"
        type: string

concurrency:
  group: benchmark-ci
  cancel-in-progress: false

jobs:
  bench:
    runs-on: ubuntu-latest
    timeout-minutes: 45
    permissions:
      contents: write
      actions: read

    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm

      - run: npm ci

      - name: Load URL corpus
        id: corpus
        run: |
          CORPUS="data/benchmark/urls-${{ inputs.corpus_version || 'v1' }}.json"
          test -f "$CORPUS" || (echo "Missing $CORPUS" && exit 1)
          echo "path=$CORPUS" >> "$GITHUB_OUTPUT"
          node -e "const c=require('./$CORPUS'); console.log('urls='+c.urls.length)"

      - name: Run ForgeKit benchmark matrix
        env:
          FORGEKIT_API_KEY: ${{ secrets.FORGEKIT_BENCHMARK_API_KEY }}
          FORGEKIT_API_URL: https://useforgekit.dev
        run: |
          mkdir -p data/benchmark/runs
          WEEK=$(date -u +%Y-W%V)
          OUT="data/benchmark/runs/${WEEK}.json"
          node scripts/pseo/run-benchmark-matrix.mjs \
            --corpus "${{ steps.corpus.outputs.path }}" \
            --runs "${{ inputs.runs_per_url || '3' }}" \
            --providers forgekit \
            --output "$OUT"
          echo "RUN_FILE=$OUT" >> "$GITHUB_ENV"

      - name: Upload run artifact (retention)
        uses: actions/upload-artifact@v4
        with:
          name: benchmark-${{ github.run_id }}
          path: data/benchmark/runs/
          retention-days: 90

      - name: Commit weekly run (raw only — does NOT touch competitors.json)
        run: |
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add data/benchmark/runs/
          git diff --staged --quiet || git commit -m "chore(benchmark): weekly CI run $(date -u +%Y-W%V)"
          git push

      - name: ForgeKit P95 regression gate
        run: node scripts/pseo/benchmark-regression-gate.mjs --run "$RUN_FILE" --threshold 0.15
```

Create `.github/workflows/benchmark-promote.yml` (monthly, **after** 4 weekly runs):

```yaml
name: Benchmark promote

on:
  schedule:
    - cron: "0 9 1 * *" # 1st of month 09:00 UTC
  workflow_dispatch:

jobs:
  promote:
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "22"
          cache: npm
      - run: npm ci

      - name: Aggregate last 4 weekly runs
        run: |
          node scripts/pseo/promote-benchmarks.mjs \
            --runs-dir data/benchmark/runs \
            --weeks 4 \
            --corpus data/benchmark/urls-v1.json \
            --dry-run > promote-preview.json
          cat promote-preview.json

      - name: Regression gate (ForgeKit P95 WoW)
        run: node scripts/pseo/benchmark-regression-gate.mjs --promote-preview promote-preview.json --threshold 0.15

      - name: Apply promote + open PR
        env:
          GH_TOKEN: ${{ github.token }}
        run: |
          node scripts/pseo/promote-benchmarks.mjs \
            --runs-dir data/benchmark/runs \
            --weeks 4 \
            --corpus data/benchmark/urls-v1.json \
            --write
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git checkout -b chore/benchmark-promote-$(date +%Y%m)
          git add data/pseo/competitors.json data/benchmark/forgekit-latest.json docs/ops/benchmark-substantiation/
          git commit -m "chore(benchmark): promote monthly latency snapshots"
          git push -u origin HEAD
          gh pr create --title "chore(benchmark): monthly latency promote" \
            --body "Automated promote from last 4 weekly CI runs. Review FTC substantiation files before merge."
```

**Update `.github/workflows/pseo-refresh.yml`:** Remove the `Monthly benchmark refresh` step (`npm run pseo:refresh-benchmarks`). Keep only `pseo:refresh-jobs` for screenshot metadata.

---

### 3. URL corpus file structure — `data/benchmark/urls-v1.json`

Frozen, versioned corpus. **Never** mutate in place — add `urls-v2.json` for changes.

```json
{
  "version": "v1",
  "frozenAt": "2026-09-01",
  "description": "Rights-cleared public URLs for screenshot API latency benchmarking. SPA, static, and heavy-JS mix.",
  "defaults": {
    "viewport": { "width": 1280, "height": 720 },
    "waitMs": 2000,
    "format": "png",
    "runsPerUrl": 3,
    "timeoutMs": 60000
  },
  "urls": [
    {
      "id": "static-example",
      "url": "https://example.com",
      "tags": ["static", "baseline"],
      "weight": 1.0
    },
    {
      "id": "spa-hn",
      "url": "https://news.ycombinator.com",
      "tags": ["dynamic", "news"],
      "weight": 1.0
    },
    {
      "id": "heavy-js",
      "url": "https://vercel.com",
      "tags": ["marketing", "nextjs"],
      "weight": 1.0
    }
  ],
  "providers": {
    "forgekit": {
      "adapter": "forgekit",
      "env": ["FORGEKIT_API_KEY", "FORGEKIT_API_URL"]
    },
    "screenshotone": {
      "adapter": "screenshotone",
      "env": ["SCREENSHOTONE_ACCESS_KEY"],
      "enabled": false
    }
  },
  "aggregation": {
    "method": "weighted_median",
    "reportMetrics": ["p50", "p95", "success_rate"]
  }
}
```

**Target size:** 10 URLs for v1 (ship fast), expand to 25 for v2 post-50% gate. Each URL needs `id`, `url`, `tags`, `weight` (default 1.0).

**Companion file:** `data/benchmark/forgekit-latest.json` — written by promote script, read at build time by `forgekitFeatureRow()`.

---

### 4. Promote script — weekly artifact → `competitors.json`

**New file:** `scripts/pseo/promote-benchmarks.mjs`

**Inputs:**
- `--runs-dir data/benchmark/runs` — glob `*.json` weekly run files
- `--weeks 4` — use last N weekly files
- `--corpus data/benchmark/urls-v1.json`
- `--write` — mutate `competitors.json` + `forgekit-latest.json` (omit for dry-run)
- `--dry-run` — stdout JSON preview only

**Algorithm per provider:**

1. Load all run files in date range; flatten `results[]` per URL.
2. Drop failed runs; compute per-URL median `totalMs`.
3. Weighted median across URLs → `p50Ms`; weighted P95 → `p95Ms`.
4. `successRate` = successful runs / attempted runs.
5. Write `benchmarkSnapshot` on each `Competitor` where provider adapter exists; for competitors without live adapter, set `status: "pending"` and **do not** write `api_response_ms`.
6. Map `p50Ms` → `featureMatrix.api_response_ms` (displayed value; P95 stored in snapshot only).
7. Set `lastVerified` to promote date (ISO date).
8. Write `data/benchmark/forgekit-latest.json` for ForgeKit row.
9. Emit/update `docs/ops/benchmark-substantiation/{provider}.md` (§8).
10. Print `promote-preview.json` with delta vs previous promote for regression gate.

**Post-merge ops:** `npm run pseo:seed` to sync `page_data_points` (`api_response_ms`, `last_verified`, `benchmark_snapshot`).

**New npm scripts in `package.json`:**

```json
"pseo:bench-matrix": "node scripts/pseo/run-benchmark-matrix.mjs",
"pseo:promote-benchmarks": "node scripts/pseo/promote-benchmarks.mjs",
"pseo:benchmark-gate": "node scripts/pseo/benchmark-regression-gate.mjs"
```

**Extend `packages/screenshot-benchmark/bench.mjs`:** Add `--provider forgekit|screenshotone` and `--corpus <path>` flags; matrix runner orchestrates N×M calls.

---

### 5. TypeScript type extensions — `BenchmarkSnapshot`

Add to `src/lib/pseo/types.ts`:

```ts
export type BenchmarkStatus = "pending" | "measured" | "stale" | "failed";

export type BenchmarkSnapshot = {
  status: BenchmarkStatus;
  provider: string; // competitor slug or "forgekit"
  corpusVersion?: string; // "v1"
  measuredAt?: string; // ISO date of promote, not individual run
  p50Ms?: number;
  p95Ms?: number;
  successRate?: number; // 0–1
  sampleRuns?: number;
  sampleUrls?: number;
  runIds?: string[]; // GHA run IDs or week labels, e.g. ["2026-W35","2026-W36"]
  methodologyUrl?: string; // "/benchmarks/methodology"
};

export type CompetitorFeatureMatrix = {
  managed_infrastructure: boolean;
  api_response_ms?: number | null; // null when pending
  javascript_rendering: boolean;
  pdf_generation: boolean;
  mcp_support: boolean;
  free_tier: boolean;
  rate_limit_per_min: number | null;
  sdk_languages: string;
};

export type Competitor = {
  // ...existing fields
  featureMatrix: CompetitorFeatureMatrix;
  benchmarkSnapshot?: BenchmarkSnapshot;
};
```

Update `mapComparisonPage()` in `seed-mappers.ts` to add data point:

```ts
{ page_key: `comparison:${c.slug}`, key: "benchmark_snapshot", value: c.benchmarkSnapshot ?? { status: "pending" }, source: "benchmark" }
```

---

### 6. `BenchmarkTable` component spec

**File:** `src/components/pseo/BenchmarkTable.tsx`

**Props:**

```ts
type BenchmarkTableProps = {
  competitorName: string;
  competitorSnapshot?: BenchmarkSnapshot;
  forgekitSnapshot?: BenchmarkSnapshot;
  rows: ReturnType<typeof comparisonTableRows>; // or dedicated BenchmarkRow[]
  lastVerified?: string;
  showStatistics?: boolean; // GEO Statistics Addition prose
};
```

**Columns:**

| Column | Content |
|--------|---------|
| Feature | Row label |
| ForgeKit | Value; `text-muted` + ⏳ icon when `pending` |
| {competitorName} | Value; same pending treatment |

**Behavior:**

- Extract latency row(s) into a visually distinct **"Live benchmark (CI corpus)"** `<section>` above the static feature table.
- Pending cells: `<span className="text-muted italic">Pending measurement</span>` — never a number.
- Measured latency: `<span className="font-mono">{p50Ms}ms</span>` with footnote *"P50, N={sampleRuns} runs across {sampleUrls} URLs"*.
- **FreshnessBadge:** Render inside section header when `lastVerified` present:

```tsx
<div className="flex items-center gap-3">
  <h2>Live benchmark</h2>
  {lastVerified ? (
    <FreshnessBadge date={lastVerified} label="Last verified" />
  ) : (
    <span className="font-mono text-xs text-muted">Benchmark pending</span>
  )}
</div>
```

- **Statistics prose** (`showStatistics`): one sentence above table, e.g. *"Across our frozen 10-URL corpus, ForgeKit P50 latency was {X}ms ({Y}% faster than {competitor} at {Z}ms) with {successRate}% success rate (measured {date})."* — only when both sides `status === "measured"`.
- Highlight faster P50 with subtle `text-accent` on the winning cell; always show ≥1 competitor-win row elsewhere (P1 step 1.6) in the static feature table, not fabricated latency wins.
- `aria-label` on table: `"{competitorName} vs ForgeKit benchmark results"`.

**Integration in `page.tsx`:** Replace inline `<table>` for feature comparison with `<BenchmarkTable>` for the latency section; keep existing feature/pricing tables below.

---

### 7. `benchmarkDatasetSchema()` JSON-LD function spec

**File:** `src/lib/seo/schema.ts`

```ts
export function benchmarkDatasetSchema(input: {
  name: string; // "ForgeKit vs Puppeteer Screenshot API Benchmark"
  description: string;
  path: string;
  dateModified: string; // lastVerified
  corpusVersion: string;
  variables: Array<{
    name: string; // "p50_response_ms"
    description: string;
    unitText: string; // "millisecond"
  }>;
  distributions: Array<{
    propertyID: string; // "forgekit_p50"
    name: string;
    value: number;
    unitText: string;
  }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Dataset",
    name: input.name,
    description: input.description,
    url: `${APP_URL}${input.path}`,
    dateModified: input.dateModified,
    creator: { "@type": "Organization", name: "ForgeKit" },
    license: "https://github.com/forgekit/ai-playground/blob/main/packages/screenshot-benchmark/LICENSE",
    isAccessibleForFree: true,
    measurementTechnique: "Automated screenshot API latency via open-source harness",
    variableMeasured: input.variables.map((v) => ({
      "@type": "PropertyValue",
      name: v.name,
      description: v.description,
      unitText: v.unitText,
    })),
    distribution: input.distributions.map((d) => ({
      "@type": "DataDownload",
      contentUrl: `${APP_URL}/benchmarks/methodology#${d.propertyID}`,
      encodingFormat: "application/json",
      name: d.name,
      ...(d.value != null ? { contentSize: String(d.value) } : {}),
    })),
  };
}
```

**Usage in `comparison/[competitor]/page.tsx`:** Append to schema array only when `competitor.benchmarkSnapshot?.status === "measured"`:

```ts
benchmarkDatasetSchema({
  name: `${competitor.name} vs ForgeKit Screenshot API Benchmark`,
  description: `P50/P95 latency on frozen corpus ${corpusVersion}`,
  path: `/comparisons/${param}`,
  dateModified: competitor.lastVerified,
  corpusVersion: competitor.benchmarkSnapshot.corpusVersion ?? "v1",
  variables: [
    { name: "p50_response_ms", description: "Median end-to-end latency", unitText: "millisecond" },
    { name: "p95_response_ms", description: "95th percentile latency", unitText: "millisecond" },
  ],
  distributions: [
    { propertyID: "forgekit_p50", name: "ForgeKit P50", value: forgekitSnap.p50Ms!, unitText: "ms" },
    { propertyID: `${competitor.slug}_p50`, name: `${competitor.name} P50`, value: snap.p50Ms!, unitText: "ms" },
  ],
})
```

Omit `Dataset` schema entirely when status is `pending` — avoids structured data claiming unmeasured values.

---

### 8. FTC substantiation file template

**Directory:** `docs/ops/benchmark-substantiation/`  
**One file per measured provider:** `{provider}.md` (e.g. `forgekit.md`, `screenshotone.md`)

```markdown
# Benchmark substantiation — {Provider Name}

**Provider slug:** `{slug}`
**Last promoted:** {YYYY-MM-DD}
**Corpus version:** {v1}
**Promote PR:** #{number} / commit {sha}

## Claim published on site

- Comparison pages state P50 response time of **{p50Ms}ms** (P95: {p95Ms}ms).
- Source field: `competitors.json` → `benchmarkSnapshot` + `featureMatrix.api_response_ms`.

## Measurement method

| Field | Value |
|-------|-------|
| Harness | `@forgekit/screenshot-benchmark` v{packageVersion} |
| Commit | {harnessGitSha} |
| Corpus | `data/benchmark/urls-{version}.json` ({N} URLs) |
| Runs per URL | {runsPerUrl} |
| Aggregation | Weighted median → P50; weighted P95 |
| Region | `us-east-1` (GitHub Actions `ubuntu-latest` egress) |
| API endpoint | {endpointUrl} |
| Date range | {firstRunDate} – {lastRunDate} |
| Weekly run files | {list of run JSON paths} |

## Raw evidence

- GHA artifacts: benchmark-{run_id} (90-day retention)
- Committed runs: `data/benchmark/runs/{YYYY-Www}.json`

## Success / failure

- Attempted runs: {n}
- Successful runs: {n}
- Success rate: {pct}%
- Failures logged: {brief or "none"}

## Substantiation checklist (FTC)

- [ ] Claim matches aggregated data (not single best run)
- [ ] Methodology page public at `/benchmarks/methodology`
- [ ] Date shown on page (`FreshnessBadge`) matches `lastVerified`
- [ ] Competitor trademarks used nominatively; disclaimer on comparison pages
- [ ] No jitter or synthetic randomness in pipeline
- [ ] Reviewer sign-off: {name}, {date}

## Changes since last promote

| Metric | Previous | Current | Δ |
|--------|----------|---------|---|
| P50 | {prev}ms | {curr}ms | {delta}% |
| P95 | {prev}ms | {curr}ms | {delta}% |
```

Promote script auto-fills tables; human checks boxes before merging monthly PR.

---

### 9. Rollback — ForgeKit P95 degrades >15% week-over-week

**Script:** `scripts/pseo/benchmark-regression-gate.mjs`

**Weekly CI gate (end of `benchmark-ci.yml`):**

1. Load current week run + previous week run from `data/benchmark/runs/`.
2. Compute ForgeKit `p95Ms` per corpus (same aggregation as promote).
3. If `(current.p95 - previous.p95) / previous.p95 > 0.15`:
   - Exit code **1** (fail workflow).
   - Do **not** delete prior runs; open GitHub issue via workflow step.
   - Comparison pages **unchanged** (still show last promoted values).

**Monthly promote gate:**

1. Compare preview `forgekit.p95Ms` vs `data/benchmark/forgekit-latest.json` from prior promote.
2. Same 15% threshold — block PR creation if breached.
3. Optional: compare against 4-week rolling median; alert (warn) at 10%, fail at 15%.

**Rollback procedure:**

| Step | Action |
|------|--------|
| R1 | Do not merge promote PR |
| R2 | `git revert` last promote commit on `main` if already merged |
| R3 | `npm run pseo:seed` to restore `page_data_points` |
| R4 | Mark `benchmarkSnapshot.status = "stale"` in reverted JSON if data is suspect |
| R5 | Investigate: API regression, corpus URL changed, provider outage |
| R6 | Re-run weekly CI after fix; require 2 consecutive green weeks before promote |

**Page behavior during incident:** Keep last **verified** numbers with `FreshnessBadge`; add site-wide banner on `/comparisons/*` only if promote was reverted: *"Benchmark refresh delayed — figures from {date}."*

---

### P3-E implementation checklist

| # | Task | File(s) | Gate |
|---|------|---------|------|
| E.1 | **Ship jitter removal** (§1) | `refresh-benchmarks.mjs`, `pseo-refresh/route.ts`, `templates.ts`, `competitors.json` | **Immediate (P0)** |
| E.2 | Add URL corpus v1 (10 URLs) | `data/benchmark/urls-v1.json` | Week 1 |
| E.3 | `run-benchmark-matrix.mjs` + extend `bench.mjs` | `scripts/pseo/`, `packages/screenshot-benchmark/` | Week 2 |
| E.4 | `benchmark-ci.yml` weekly | `.github/workflows/` | Week 2 |
| E.5 | `promote-benchmarks.mjs` + `benchmark-promote.yml` | `scripts/pseo/` | Week 4 (after 2+ runs) |
| E.6 | Types + seed mapper | `types.ts`, `seed-mappers.ts` | With E.5 |
| E.7 | `BenchmarkTable` + page integration | `BenchmarkTable.tsx`, `page.tsx` | P1 (post-25% index) |
| E.8 | `benchmarkDatasetSchema()` | `schema.ts`, `page.tsx` | With E.7 |
| E.9 | `/benchmarks/methodology` page | `src/app/benchmarks/methodology/page.tsx` | With E.7 |
| E.10 | Substantiation docs | `docs/ops/benchmark-substantiation/` | Each promote |
| E.11 | Remove benchmark step from `pseo-refresh.yml` | `.github/workflows/pseo-refresh.yml` | **Immediate** |

---

## P3 Refinement: Publish Gate & Corpus Expansion Specification

**Prerequisites:** Global impression index ≥50% (`decidePublishCadence` unpauses), per-template index ≥60% for the template being expanded, `screenshot`/`qr` remain in `FROZEN_PUBLISH_TEMPLATES`.

**Current baseline (Sep 2026):**

| Template | Published | Target | Net new URLs |
|----------|-----------|--------|--------------|
| `comparison` | 12 (`competitors.json`) | 50 | +38 |
| `alternative` | 12 (1:1 with competitors) | 50 | +38 |
| `workflow` | 3 (`WORKFLOW_TEMPLATES`) | 50 | +47 |
| `integration` | 100 (`integrations.json`) | 140 | +40 (after enrich-all-100) |

**Integration category inventory** (`data/pseo/integrations.json`): framework 27, serverless 24, workflow 22, platform 21, ai 3, database 1, ci-cd 1, devops 1.

**Engineering touchpoints:** `src/lib/pseo/publish-gate.ts` (new), `quality-score.ts`, `seed-mappers.ts`, `publish-worker.ts`, `pilot-gate.ts`, `staged-seed.ts`, `templates.ts`, `indexnow.ts`.

---

### 1. `publishPassesGate()` — implementation

New file: `src/lib/pseo/publish-gate.ts`. Called from `seed-mappers.ts` (enqueue-time), `scripts/pseo/seed-db.ts` (staged queue build), and optionally inside `pseo_publish_due_batch` via a pre-flight RPC later.

```typescript
import { computeQualityScore, lexicalOverlap, type PageQualityInput } from "@/lib/pseo/quality-score";
import { integrationQuickStart } from "@/lib/pseo/templates";
import type { PageTemplate } from "@/lib/pseo/types";

export type PublishGateInput = PageQualityInput & {
  /** Slug-specific runnable code (comparison migration, integration quick start, workflow example). */
  slugSpecificCode?: string;
  /** Generic fallback snippet is rejected for expansion templates. */
  usesGenericFallback?: boolean;
  /** For comparisons/alternatives: live benchmark row present in page_data_points. */
  hasLiveBenchmark?: boolean;
  /** For integrations: category-specific quick-start, not the generic fetch stub. */
  integrationCategory?: string;
  /** For workflows: both node + python examples present. */
  hasWorkflowExamples?: boolean;
};

export type PublishGateResult = {
  passed: boolean;
  recommendation: "publish" | "noindex" | "reject";
  reasons: string[];
  quality: ReturnType<typeof computeQualityScore>;
};

const EXPANSION_TEMPLATES = new Set<PageTemplate>([
  "comparison",
  "alternative",
  "integration",
  "workflow",
]);

const GENERIC_INTEGRATION_MARKERS = [
  "async function captureScreenshot(url: string)",
  "const FORGEKIT_KEY = process.env.FORGEKIT_API_KEY",
];

function isGenericIntegrationCode(code: string): boolean {
  return GENERIC_INTEGRATION_MARKERS.every((m) => code.includes(m));
}

function hasSlugSpecificCode(input: PublishGateInput): boolean {
  if (input.slugSpecificCode?.trim()) return true;
  if (input.template === "integration" && input.integrationCategory) {
    const code = integrationQuickStart(input.slug, input.slug, input.integrationCategory);
    return !isGenericIntegrationCode(code);
  }
  return false;
}

export function publishPassesGate(input: PublishGateInput): PublishGateResult {
  const reasons: string[] = [];
  const quality = computeQualityScore(input);

  if (!quality.passed) {
    for (const [gate, result] of Object.entries(quality.gates)) {
      if (!result.passed) reasons.push(`${gate}: ${result.value} (need ${result.threshold})`);
    }
    if (quality.score < 75) reasons.push(`score: ${quality.score} (need ≥75)`);
  }

  if (quality.recommendation === "noindex") {
    reasons.push("sibling lexical overlap >60% — noindex or rewrite body");
  }

  if (EXPANSION_TEMPLATES.has(input.template as PageTemplate)) {
    if (!hasSlugSpecificCode(input) || input.usesGenericFallback) {
      reasons.push("missing slug-specific code (generic integration stub rejected)");
    }
    if (input.template === "comparison" && !input.hasLiveBenchmark) {
      reasons.push("comparison missing live benchmark data point (api_response_ms from CI, not jitter)");
    }
    if (input.template === "alternative" && input.siblingTexts?.length) {
      const maxOverlap = Math.max(
        ...input.siblingTexts.map((s) => lexicalOverlap(input.bodyText ?? "", s)),
      );
      if (maxOverlap >= 0.6) {
        reasons.push(`alternative/comparison overlap ${(maxOverlap * 100).toFixed(0)}% ≥60%`);
      }
    }
    if (input.template === "workflow" && !input.hasWorkflowExamples) {
      reasons.push("workflow missing node + python examples");
    }
  }

  const passed = reasons.length === 0 && quality.passed;
  const recommendation = reasons.some((r) => r.includes("noindex") || r.includes("overlap"))
    ? "noindex"
    : passed
      ? "publish"
      : "reject";

  return { passed, recommendation, reasons, quality };
}
```

**Wire-up:**

1. Replace `resolveStatus()` in `seed-mappers.ts` with `publishPassesGate()` — map `recommendation` → `PageStatus` (`reject` → `draft`, `noindex` → `noindex`, `publish` → `published` for retro / `draft` for staged).
2. Staged seed (`buildStagedSeedPlan`) only enqueues rows where `publishPassesGate().passed === true`.
3. CLI: `npm run pseo:validate -- --slug comparison/puppeteer` should call the same function (align `quality-gates.mjs` overlap threshold from 0.85 → 0.60 to match `quality-score.ts`).

---

### 2. Exact batch schedule

Cadence from `pilot-gate.ts`: **25/day** at 50–70% global index (`REDUCED_BATCH_LIMIT`), **30/day** at ≥70% (`NORMAL_BATCH_LIMIT`). Screenshot/qr always excluded. Batch IDs follow `pilot-{YYYY-MM-DD}-{template}-{nn}` (`staged-seed.ts`).

| Phase | Batch ID | Template | Action | Δ URLs | Cumulative | Calendar (25/day) | Gate before next |
|-------|----------|----------|--------|--------|------------|-------------------|------------------|
| **P3-0** | `enrich-integrations` | `integration` | Redeploy enriched content for existing 100 slugs (content_hash bump, no new URLs) | 0 | 100 | Deploy week | Per-template integration index ≥60% |
| **P3-1** | `pilot-*-comparison-01` | `comparison` | Add 13 competitors (batch 1) | +13 | 25 | Day 1 | 2-week hold |
| **P3-1** | `pilot-*-alternative-01` | `alternative` | Mirror comparison batch 1 | +13 | 25 | Day 2 | ↑ |
| **P3-2** | `pilot-*-comparison-02` | `comparison` | Add 13 competitors (batch 2) | +13 | 38 | Day 3 | 2-week hold |
| **P3-2** | `pilot-*-workflow-01` | `workflow` | First 17 workflow slugs (3→20) | +17 | 20 | Days 4–5 | ↑ |
| **P3-3** | `pilot-*-comparison-03` | `comparison` | Add 12 competitors (batch 3) | +12 | **50** | Day 6 | 2-week hold |
| **P3-3** | `pilot-*-alternative-02` | `alternative` | Add 13 alternatives | +13 | 38 | Day 7 | ↑ |
| **P3-4** | `pilot-*-alternative-03` | `alternative` | Add 12 alternatives | +12 | **50** | Day 8 | 2-week hold |
| **P3-4** | `pilot-*-integration-mcp` | `integration` | 8 MCP pages (5 clients + 3 capability) | +8 | 108 | Day 9 | ↑ |
| **P3-5** | `pilot-*-workflow-02` | `workflow` | Slugs 21–35 | +15 | 35 | Days 10–11 | 2-week hold |
| **P3-5** | `pilot-*-integration-exp-01` | `integration` | +12 selective (CMS/platforms) | +12 | 120 | Day 12 | ↑ |
| **P3-6** | `pilot-*-workflow-03` | `workflow` | Slugs 36–50 | +15 | **50** | Days 13–14 | 2-week hold |
| **P3-6** | `pilot-*-integration-exp-02` | `integration` | +20 (AI agents + monitoring) | +20 | **140** | Days 15–16 | Final review |

**Competitor batch slugs (38 net new, priority order):**

- Batch 1 (+13): `microlink`, `bannerbear`, `htmlcsstoimage`, `grabzit`, `url2png`, `prerender`, `ferrum`, `cloudconvert`, `convertapi`, `docraptor`, `pdflayer`, `pdfcrowd`, `shot-scraper`
- Batch 2 (+13): `pagepeeker`, `snaprender`, `site-shot`, `websnapper`, `roden`, `capturekit`, `blitapp`, `api2pdf`, `pdfmyurl`, `webshot`, `browshot`, `restpack`, `screenshotlayer`
- Batch 3 (+12): `thumbnail`, `page2images`, `website-screenshot`, `screenshotapi`, `screenshotmachine`, `stillio`, `visualping`, `changedetection`, `monitorus`, `urlbox-enterprise`, `screenshotlayer-api`, `pagepeeker-pro`

(Finalize against GSC impression data for competitor-branded queries before seeding.)

**Workflow batches:** see §5 for slug assignment per batch.

**Pause rules:** If global impression index drops below 50% for 2 consecutive weekly logs → `decidePublishCadence` pauses all publishing; drain in-flight batch, do not schedule new batches until recovery.

---

### 3. Per-batch verification checklist (GSC)

Run after each 2-week hold (`npm run pseo:gsc`, `/dashboard/pseo`). **Do not schedule the next batch until all pass.**

| Check | Source | Pass threshold | Fail action |
|-------|--------|----------------|-------------|
| Global impression index | `buildGscReport().pilotGate.indexation.current` | ≥50% (hold expansion if <50%) | Pause queue; resume P0 link pass |
| Template impression index | `report.segments.find(s => s.template === T).indexRate` | ≥60% for expanding template | Exclude template via `excludedTemplates`; fix content differentiation |
| Discovered-not-indexed delta | GSC Page Indexing export | Flat or declining vs prior batch | Delay next batch 1 week |
| New-batch URL indexation | Inspect 10% sample of batch URLs | ≥40% with ≥1 impression within 14d | Reduce batch size 50%; enrich before continuing |
| Crawled-not-indexed rate | URL Inspection cron sample | <5% of inspected batch URLs | Apply 4R on affected template |
| Commercial CTR | `pilotGate.ctrCommercial.current` | ≥2.5% or improving WoW | Enrich CTAs before next batch (P1) |
| Sibling cannibalization | GA4 `pseo_template` + query | No new query/page pairs with >30% URL overlap | Merge or differentiate titles |
| Orphan rate (T0) | `npm run pseo:orphan-check` | <5% on batch templates | Wire `buildIncomingLinkMap()` links before publish |

**Batch log template** (append to `docs/ops/indexation-week-N.md`):

```
Batch: pilot-2026-09-15-comparison-01
Published: 13 comparisons + 13 alternatives
Global index: 52.1% → 51.8% (PASS hold)
Comparison segment index: 64% (PASS)
Sample indexed: 6/13 batch URLs with impressions (PASS)
Discovered queue: 412 → 398 (PASS)
Decision: PROCEED to comparison-02
```

---

### 4. `integrationQuickStart()` expansion plan (100 slugs)

**Today:** 6 slug-specific pilots in `templates.ts` (`nextjs`, `django`, `fastapi`, `vercel-functions`, `cursor`, `langchain`); `cursor` has code but is **not** in `integrations.json` yet. The other 94 slugs fall through to the generic `captureScreenshot` stub — blocked by `publishPassesGate()`.

**Strategy:** Category-level template functions; slug overrides only where syntax differs materially.

| Category | Count | Template function | Example slugs |
|----------|-------|-------------------|---------------|
| `framework` | 27 | `frameworkQuickStart(slug, name)` — Node, Python, Ruby, PHP, JVM sub-templates | `nextjs` keeps App Router route; `express` gets `router.post` |
| `serverless` | 24 | `serverlessQuickStart(slug, name)` — env secret + timeout comment | `vercel-functions`, `aws-lambda`, `cloudflare-workers` |
| `workflow` | 22 | `workflowIntegrationQuickStart(slug, name)` — job poll + state persistence | `inngest`, `temporal`, `n8n`, `zapier` |
| `platform` | 21 | `platformQuickStart(slug, name)` — webhook or cron trigger | `shopify`, `stripe`, `kubernetes` |
| `ai` | 3 | `aiQuickStart(slug, name)` — MCP config or LangChain tool | `openai`, `langchain`, `vercel-ai-sdk` |
| `database` | 1 | `databaseQuickStart` — capture → store URL | `supabase` |
| `ci-cd` | 1 | `ciCdQuickStart` — GitHub Actions step | `github-actions` |
| `devops` | 1 | `devopsQuickStart` — sidecar/curl from container | `docker` |

**Rollout inside P3-0 enrich phase:**

1. Refactor `integrationQuickStart()` to dispatch on `category`, then `slug` override map.
2. Convert `integrationPatterns()` bullets to paired `CodeBlock` sections on `/integrations/[tech]`.
3. Bump `word_count` to ≥900 and `data_point_count` ≥8 in seed for enriched pages.
4. Top 20 by GSC impressions get StackBlitz (`starterRepo` from `STARTER_REPO_URLS` where available).

**Slug-specific override priority (ship first):** `nextjs`, `express`, `django`, `fastapi`, `rails`, `laravel`, `vercel-functions`, `aws-lambda`, `supabase`, `github-actions`, `openai`, `langchain`, `vercel-ai-sdk`, `inngest`, `n8n`, `zapier`, `shopify`, `stripe`, `resend`, `sentry`.

---

### 5. `WORKFLOW_TEMPLATES` extension + first 20 slugs

**Extended type** (`src/lib/pseo/templates.ts`):

```typescript
export type WorkflowTool = "screenshot" | "pdf" | "qr";

export type WorkflowTemplate = {
  slug: string;
  title: string;
  tool: WorkflowTool;
  trigger: "schedule" | "webhook" | "event" | "mcp";
  destination: string;
  /** Two integration pages linked from workflow spoke */
  integrationSlugs: [string, string];
  /** Utility hub cross-link */
  hubPath: "/screenshots" | "/pdf" | "/qr-codes";
  architecture: { step: string; actor: string }[];
};

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  // existing 3 retained...
];
```

Add `workflowExample(slug): { node: string; python: string }` alongside — full runnable snippets with `FORGEKIT_API_KEY`, job poll, and destination stub.

**First 20 slugs (full spec):**

| # | Slug | Title | Tool | Trigger → Destination | Integrations | Hub |
|---|------|-------|------|----------------------|--------------|-----|
| 1 | `screenshot-to-slack` | Send website screenshot to Slack | screenshot | webhook → Slack webhook | `nextjs`, `zapier` | `/screenshots` |
| 2 | `screenshot-to-email` | Email screenshot on schedule | screenshot | schedule → email | `resend`, `github-actions` | `/screenshots` |
| 3 | `pdf-to-email` | Email PDF report on schedule | pdf | schedule → email | `resend`, `django` | `/pdf` |
| 4 | `screenshot-mcp-agent` | Agent captures page via MCP | screenshot | mcp → agent memory | `cursor`, `openai` | `/screenshots` |
| 5 | `qr-event-checkin` | QR event check-in workflow | qr | event → webhook | `express`, `supabase` | `/qr-codes` |
| 6 | `screenshot-to-s3` | Archive captures to object storage | screenshot | schedule → S3 | `aws-lambda`, `django` | `/screenshots` |
| 7 | `pdf-invoice-generation` | Generate PDF invoices nightly | pdf | schedule → storage | `stripe`, `fastapi` | `/pdf` |
| 8 | `screenshot-regression-ci` | Visual regression in CI | screenshot | event → GitHub PR comment | `github-actions`, `docker` | `/screenshots` |
| 9 | `screenshot-to-discord` | Post capture to Discord channel | screenshot | webhook → Discord | `express`, `vercel-functions` | `/screenshots` |
| 10 | `pdf-contract-delivery` | Sign-and-send PDF workflow | pdf | webhook → email | `resend`, `nextjs` | `/pdf` |
| 11 | `screenshot-status-page` | Monitor status page appearance | screenshot | schedule → Slack | `inngest`, `datadog` | `/screenshots` |
| 12 | `qr-ticket-validation` | Validate event QR tickets | qr | event → API | `fastapi`, `supabase` | `/qr-codes` |
| 13 | `screenshot-competitor-track` | Track competitor homepage changes | screenshot | schedule → database | `n8n`, `neon` | `/screenshots` |
| 14 | `pdf-report-warehouse` | Weekly analytics PDF to warehouse | pdf | schedule → storage | `airflow`, `aws-lambda` | `/pdf` |
| 15 | `screenshot-on-form-submit` | Capture after form submission | screenshot | webhook → CRM | `shopify`, `webflow` | `/screenshots` |
| 16 | `screenshot-og-preview` | Generate OG image from URL | screenshot | webhook → CDN | `nextjs`, `cloudflare-workers` | `/screenshots` |
| 17 | `pdf-catalog-export` | Export product catalog PDF | pdf | schedule → email | `shopify`, `woocommerce` | `/pdf` |
| 18 | `screenshot-incident-runbook` | Attach capture to incident ticket | screenshot | event → PagerDuty | `sentry`, `temporal` | `/screenshots` |
| 19 | `qr-menu-ordering` | Restaurant QR menu flow | qr | event → webhook | `stripe`, `express` | `/qr-codes` |
| 20 | `screenshot-ai-summary` | Capture + summarize for agent | screenshot | mcp → LLM | `langchain`, `vercel-ai-sdk` | `/screenshots` |

**Batch mapping:** P3-2 ships #1–17 (existing 3 + 17 new); P3-5 ships #18–35; P3-6 ships #36–50 (remaining 15 slugs — monitoring, compliance, ecommerce variants).

**Page changes:** `src/app/workflows/[slug]/page.tsx` renders `workflowExample()`, architecture `<ol>`, and `RelatedLinksSection` pointed at `integrationSlugs` + `hubPath`.

---

### 6. MCP integration page data (`integrations.json`)

Add in batch `pilot-*-integration-mcp` (+8). Category `ai` for clients; new category `mcp` for capability pages (extend `Integration` type in `types.ts`).

```json
[
  {
    "slug": "cursor",
    "name": "Cursor",
    "category": "ai",
    "description": "Install ForgeKit MCP in Cursor for screenshot, PDF, and QR tools inside the editor.",
    "tags": ["mcp", "cursor", "agents"],
    "mcpClient": true,
    "installDeeplink": true
  },
  {
    "slug": "claude-code",
    "name": "Claude Code",
    "category": "ai",
    "description": "Connect ForgeKit MCP to Claude Code for agent-driven captures and document generation.",
    "tags": ["mcp", "claude", "anthropic", "agents"]
  },
  {
    "slug": "windsurf",
    "name": "Windsurf",
    "category": "ai",
    "description": "Add ForgeKit MCP server to Windsurf Cascade for browser automation tools.",
    "tags": ["mcp", "windsurf", "agents"]
  },
  {
    "slug": "cline",
    "name": "Cline",
    "category": "ai",
    "description": "Use ForgeKit screenshot and PDF tools from Cline via MCP.",
    "tags": ["mcp", "cline", "vscode", "agents"]
  },
  {
    "slug": "vscode-copilot",
    "name": "VS Code Copilot",
    "category": "ai",
    "description": "Configure ForgeKit MCP in VS Code for Copilot agent tool access.",
    "tags": ["mcp", "vscode", "copilot", "agents"]
  },
  {
    "slug": "mcp-screenshot",
    "name": "MCP Screenshot Tool",
    "category": "mcp",
    "description": "ForgeKit MCP screenshot tool reference — parameters, x402 pricing, and agent examples.",
    "tags": ["mcp", "screenshot", "capability"]
  },
  {
    "slug": "mcp-pdf",
    "name": "MCP PDF Tool",
    "category": "mcp",
    "description": "Generate PDFs from agents using ForgeKit MCP pdf_generate tool.",
    "tags": ["mcp", "pdf", "capability"]
  },
  {
    "slug": "mcp-x402",
    "name": "MCP x402 Payments",
    "category": "mcp",
    "description": "Pay per MCP tool call with USDC via x402 — no API key required for agents.",
    "tags": ["mcp", "x402", "payments", "agents"]
  }
]
```

**Page wiring:** Client pages reuse `McpInstallSection` + `getCursorDeeplink()` from `src/lib/discovery/mcp-install.server.ts`. Capability pages cross-link to `/docs` MCP reference. `integrationQuickStart()` already has a `cursor` MCP config block.

**Hub fix:** `/integrations` hub references MCP slugs that do not exist yet — this batch resolves broken internal links.

---

### 7. `publish_queue` × `pilot-gate.ts` at 50% / 70%

```
┌─────────────────────┐     GSC 28d      ┌──────────────────────┐
│  getLivePublishCadence │ ──────────────► │ decidePublishCadence │
│  (publish-worker.ts)   │                 │  (pilot-gate.ts)     │
└─────────────────────┘                 └──────────┬───────────┘
                                                    │
                    ┌───────────────────────────────┼───────────────────────────────┐
                    │ indexRate < 50%               │ 50% ≤ rate < 70%              │ rate ≥ 70%
                    ▼                               ▼                               ▼
             paused: true                    paused: false                      paused: false
             batchLimit: 0                   batchLimit: 25                     batchLimit: 30
             excluded: frozen +              excluded: frozen +                 excluded: frozen +
               low per-template                low per-template                   low per-template
```

**`decidePublishCadence` thresholds** (`pilot-gate.ts`):

| Constant | Value | Effect |
|----------|-------|--------|
| `PILOT_GATE_TARGETS.reduceCadence` | 0.5 | Below → `paused: true`, `batchLimit: 0` — **no `publishDueBatch` calls** |
| `PILOT_GATE_TARGETS.indexation` | 0.7 | Below → `REDUCED_BATCH_LIMIT` (25); at/above → `NORMAL_BATCH_LIMIT` (30) |
| `PILOT_GATE_TARGETS.perTemplateMin` | 0.6 | Templates with segment `indexRate < 60%` added to `excludedTemplates` |

**RPC interaction** (`pseo_publish_due_batch`): receives `p_limit` from cadence and `p_excluded_templates` — skips pending queue rows whose `pages.template` is excluded. Rows stay `pending` until template recovers.

**Prune symmetry** (`prune-candidates.ts`): `executeAllowed` only when `indexRate >= 0.7`.

**P3 expansion rule:** Do not insert new `publish_queue` rows for expansion templates until global index ≥50%. Enrichment (P3-0) updates existing published pages in place — no queue slot consumed.

---

### 8. Quality gate integration

**Canonical implementation:** `src/lib/pseo/quality-score.ts` (not `scripts/pseo/quality-gates.mjs`, which still uses 85% overlap — **fix CLI to 60%**).

| Gate | Threshold | Code reference |
|------|-----------|----------------|
| Word count | ≥800 (≥500 tool pages) | `computeQualityScore` `minWords` |
| Data points | ≥8 | `minDataPoints` |
| Data sources | ≥3 distinct | `minSources` |
| H2 sections | ≥4 | `minH2` |
| Internal links | ≥8 | `minLinks` |
| Sibling uniqueness | ≤60% lexical overlap (≥40% unique) | `maxOverlap = 0.6`, `lexicalOverlap()` |
| Composite score | ≥75 | `minScore` |

**Template-specific enforcement via `publishPassesGate()`:**

- **Comparison:** `hasLiveBenchmark` = `page_data_points` contains `api_response_ms` with `source: "benchmark"` from CI (`screenshot-benchmark`), not seed jitter.
- **Alternative:** Hard-block if overlap vs comparison sibling ≥60% (`mapAlternativePage` already injects differentiation copy at ≥60%).
- **Integration:** Reject generic fallback from `integrationQuickStart()` (see §4).
- **Workflow:** Require `hasWorkflowExamples` (node + python) before queueing.

**Sibling set for overlap:** Same template, all published + pending slugs in current batch (`buildSeedBundle` pattern).

**Outcomes:**

| `recommendation` | `pages.status` | Queue |
|------------------|----------------|-------|
| `publish` | `draft` → published by worker | Enqueued |
| `reject` | `draft` (never published) | Not enqueued |
| `noindex` | `noindex` | Not enqueued; excluded from sitemap |

---

### 9. IndexNow ping strategy per batch

**Two channels** (do not double-ping hubs on spoke batches):

| Channel | When | URLs | Implementation |
|---------|------|------|----------------|
| Deploy hubs | Production deploy changing hubs/schema | 13 hub paths (`indexnow-deploy.ts` `DEPLOY_INDEXNOW_PATHS`) | `.github/workflows/indexnow-deploy.yml` |
| Publish batch | After each `publishDueBatch` | Only newly published spoke paths (≤25–30) | `publish-worker.ts` → `pathsToIndexNowUrls` → `pingIndexNow` |

**Per-batch rules:**

1. **P3-0 enrich:** No IndexNow (same URLs; optional deploy ping if hub listing changes).
2. **P3-1–P3-6:** Automatic via publish worker — one ping per cron run with `urlList` = that day's published paths.
3. **Cap:** `MAX_URLS_PER_BATCH = 500` (`indexnow.ts`) — not binding at 25/day.
4. **Hub refresh:** After comparison/alternative batches hit 25 and 50, include `/comparisons` and `/alternatives` in the **next deploy** IndexNow ping.
5. **Workflow hub:** Ping `/workflows` on deploy after P3-2 (20 slugs live).
6. **MCP batch:** Ping `/integrations` hub + 8 new MCP URLs on deploy.
7. **Bing WMT:** Verify receipts per [bing-webmaster-indexnow-checklist.md](../ops/bing-webmaster-indexnow-checklist.md).
8. **Failure:** 403/422 = config error, stop batch; 429/5xx = retry with backoff (`pingIndexNow`); do not re-publish URLs to retry indexing.

**Anti-pattern:** Do not IndexNow ping draft/noindex URLs or screenshot tail — `publish-worker.ts` only pings rows from `pseo_publish_due_batch`.

### P3 publish-gate implementation checklist

| # | Task | File(s) | Gate |
|---|------|---------|------|
| G.1 | Add `publishPassesGate()` | `src/lib/pseo/publish-gate.ts` | Before P3-1 |
| G.2 | Wire seed + staged queue | `seed-mappers.ts`, `staged-seed.ts` | Before P3-1 |
| G.3 | Align CLI overlap to 60% | `scripts/pseo/quality-gates.mjs` | Before P3-1 |
| G.4 | Category `integrationQuickStart` refactor | `templates.ts` | P3-0 |
| G.5 | `WORKFLOW_TEMPLATES` + `workflowExample()` | `templates.ts`, `workflows/[slug]/page.tsx` | P3-2 |
| G.6 | MCP `integrations.json` entries | `data/pseo/integrations.json`, `types.ts` | P3-4 |
| G.7 | Competitor expansion batches | `data/pseo/competitors.json` | P3-1–3 |
| G.8 | Batch verification log template | `docs/ops/indexation-week-N.md` | Each hold |

---

## P4 — Pruning pilot (post-≥70% indexation gate)

**Do NOT execute `pseo:prune` apply until ≥70%.** Dry-run only until then.

| Step | Action |
|------|--------|
| 4.1 | Score bottom 20% per template segment (not site-wide) |
| 4.2 | Exclude hubs, integrations, comparisons, alternatives from auto-prune |
| 4.3 | Pilot: 50–100 screenshot tail URLs, zero impressions, zero backlinks → **410** |
| 4.4 | Cannibalized pairs → **301** to winner |
| 4.5 | Hold 2 weeks; rollback if commercial clicks drop >10% |
| 4.6 | Scale 1 template segment per week (Belkins cadence) |
| 4.7 | Never re-publish pruned URLs |

**Screenshot tail verdict:** Liability at 3.8% index, not ballast. Keep frozen until head ≥60% indexed.

---

## P5 — Layered revenue (≥10K visits/mo + ≥50% index)

| Gate | Layer | Implementation |
|------|-------|----------------|
| G1 (5K visits) | Inline content-upgrade CTAs on top 5 comparisons | Benchmark PDF email capture via Resend |
| G2 (10K visits) | Quarterly Benchmark Report PDF + Pricing Index | Resend nurture sequence (5 emails / 14 days) |
| G2 | Sponsored integration listings pilot | 3 slots max, $200–500/mo, editorial firewall |
| G4 (Phase 6) | Complementary-tool affiliate blocks on `/compare/*` | Vercel, Supabase, Railway — never competitors |
| Never | Display ads | $40–80/mo at 10K visits; trust cost too high |

---

## Pricing & checkout architecture

**Model:** Hybrid credit-pack + subscription (ScreenshotAPI blueprint)

```
Free (200 screenshots/mo, no CC)
  → Credit packs ($5/$10/$25, never expire) ← primary pSEO conversion
    → Monthly commit ($19/$49/$149) + overage
      → Annual (20% off, offer at day 30–60)
```

| Step | Action |
|------|--------|
| P0 | Free tier + Stripe pack checkout + usage headers + 80% alert emails |
| P1 | Sub tiers + overage + mini pricing block on comparison pages |
| P2 | Annual billing + auto-refill + Stripe Billing Meters + attribution metadata |

**Checkout flow:** pSEO page demo → signup (no CC) → first API call <15 min → 80% quota alert → $10 pack default → day 7–14 sub upsell email.

**Churn warning:** ScreenshotOne's 9% monthly churn caps MRR at ~$33K regardless of traffic. Target <6% via sticky use cases (monitoring, agents/MCP).

---

## Revenue projections (conservative)

| Milestone | Indexed commercial | Visitor→paid | ARPU | Steady-state MRR |
|-----------|-------------------|--------------|------|------------------|
| Today | ~137 | 0.1–0.3% | $65–75 | ~$27K theoretical cap |
| Gate passed | ~400 | 0.5–1.0% | $75 | ~$100–200K |
| Mature | ~400 | 1.0–2.0% | $100 | ~$267–533K |

Break-even: months 7–9 post-indexation gate. Full compounding: 18+ months.

---

## Success metrics dashboard

| Metric | W8 target | 50% gate | 70% gate |
|--------|-----------|----------|----------|
| Impression index rate | 25–35% | ≥50% | ≥70% |
| T0 commercial indexed | ≥90 (40%) | ≥112 (50%) | ≥157 (70%) |
| Inbound links per T0 spoke (avg) | ≥3 | ≥5 | ≥8 |
| Visitor→signup (commercial) | — | ≥2% | ≥3% |
| Visitor→paid (commercial) | — | ≥0.5% | ≥1.0% |
| AI % of new paid | — | 1–3% | 5–15% |
| Otterly Brand Coverage | — | 10% | 25% |
| Monthly organic visits | — | 5K | 10K+ |

---

## Anti-patterns (do not)

- Resume publishing to "feed the index" (deepens discovered queue)
- Expand corpus before 50% gate
- Paid ads to unindexed pages
- Outbound affiliate links to competitors on alternatives pages
- Jitter-based benchmark data (FTC liability)
- Prune execute before 70% gate
- Display ads on developer tool comparison pages
- Paid ranking influence on sponsored listings
- Global `lastmod` bumps without content changes
- Linking 500 spokes from one mega-hub

---

## Engineering file map

| Workstream | Key files |
|------------|-----------|
| Indexation | `src/lib/pseo/pilot-gate.ts`, `sitemap.ts`, `links.ts`, `link-graph.ts` |
| Comparisons | `src/app/comparisons/[competitor]/page.tsx`, `ComparisonCta.tsx` |
| Alternatives | `src/app/alternatives/[competitor]/page.tsx`, `AlternativeCta.tsx` |
| ToolShell | `src/components/tools/ToolShell.tsx`, `ToolShellLazy.tsx`, `LiveApiDemo.tsx` |
| Attribution | `src/proxy.ts`, `src/lib/attribution/*`, `src/hooks/useAttribution.ts`, `profiles` attribution columns |
| Stripe | `src/app/api/stripe/checkout/route.ts` — extend metadata |
| Benchmarks | `packages/screenshot-benchmark`, `scripts/pseo/refresh-benchmarks.mjs` |
| Integrations | `data/pseo/integrations.json`, `src/lib/pseo/templates.ts` |
| Workflows | `src/app/workflows/[slug]/page.tsx`, `WORKFLOW_TEMPLATES` |
| GEO | `docs/ops/ai-crawler-geo-checklist.md`, `src/lib/seo/schema.ts` |
| Dashboard | `src/app/dashboard/(admin)/pseo/page.tsx` — monetization tab |

---

## Research agent evaluation summary

| # | Topic | Confidence | Key correction to plan |
|---|-------|------------|------------------------|
| 1 | Indexation recovery | **High** | 8–12 week timeline to 50%; URL Inspection is triage not accelerator |
| 2 | ScreenshotOne playbook | **High** | $32K not $100K; churn ceiling is real constraint |
| 3 | Comparison conversion | **High** | Migration CTAs on alternatives > generic signup; sticky CTA placement |
| 4 | Interactive PLG | **High** | 18% claim debunked; ToolShell already built, needs deployment |
| 5 | GEO | **High** | 2–5× AI conversion (not 10–25× site-wide); Vercel 10% verified |
| 6 | Zapier architecture | **High** | Workflows (3 pages) are biggest gap; 95% integrations have generic stubs |
| 7 | Credit-pack pricing | **High** | Packs before subs for SEO traffic; halt jitter benchmarks |
| 8 | Contextual attribution | **High** | Nakora pattern validated; OAuth state persistence required |
| 9 | Directory authority | **Medium** | Secondary signal; 6–10 week lag; Postman highest ROI |
| 10 | Migration guides | **High** | 5 deep hubs > 50 thin pages; DEV.to syndication with canonical |
| 11 | MCP pages | **High** | 6–12 month first-mover window; hub references non-existent slugs |
| 12 | Live benchmarks | **High** | Stop jitter immediately; Princeton +40% is statistics not tables alone |
| 13 | Pruning | **High** | 70% gate correct; tail is liability not ballast |
| 14 | Layered revenue | **High** | Display ads = $40–80/mo; email capture first at 5K visits |
| 15 | AI attribution | **High** | 30–50% dark AI traffic; layered measurement required |

---

## Next action (this week)

1. Run `npm run pseo:weekly-log` and record W3 baseline
2. Verify screenshot tail has zero inbound links from indexed pages
3. Submit Postman API Network listing (highest-ROI directory)
4. Begin manual hub indexing (10/day) per [indexation-week-3.md](../ops/indexation-week-3.md)
5. **Do not** ship ToolShell, expand corpus, or enable paid until 50% gate
