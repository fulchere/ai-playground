# Completed Work

Initiatives that are implemented and verified in the repo. Update this folder when a phase ships.

| Record | Summary |
|--------|---------|
| [pSEO platform & database seed](./pseo-platform-and-seed.md) | Static pSEO corpus, Supabase schema, seed pipeline, dashboard, CI scripts |
| [Growth & conversion](./growth-and-conversion.md) | Badges, alerts, email, referrals, widgets, shareable results |
| [pSEO monitoring & crons](./pseo-monitoring-and-crons.md) | GSC API, IndexNow, weekly crons, GitHub refresh workflow |
| [pSEO publish queue](./pseo-publish-queue.md) | Staged rollout: publish_queue worker, sitemap/noindex gating, pilot-gate auto-pause |
| [GitHub OAuth auth](./github-oauth-auth.md) | Supabase GitHub login, session guards, referral on signup |
| [Auth signup & login](./auth-signup-login.md) | Email magic link primary, GitHub secondary, welcome panel, provider-aware trust |
| [Signup trust & abuse prevention](./signup-trust-abuse-prevention.md) | Block throwaway GitHub accounts from free credits; fraud admin dashboard |
| [Asset pipeline](./asset-pipeline.md) | Hybrid next/image marketing + R2 product binaries; poster LCP; durable jobs |
| [CDN monitoring ops](./cdn-monitoring-ops.md) | Cloudflare R2 CDN (free tier), CrUX monitor, Performance CI |
| [pSEO shot seeding](./pseo-shot-seeding.md) | shot_seed_queue worker, Browserless capture, shot-assets codegen |
| [PDF streaming & download](./pdf-streaming-download.md) | Presigned job download, Chromium PDF watermark, r2_key on jobs |
| [CWV CI gates](./cwv-ci-gates.md) | Lighthouse CI, size-limit, shot byte budget |
| [CWV field re-measure](./cwv-field-remeasure.md) | Post-deploy field monitoring stack and lab targets |
| [x402 payments](./x402-payments.md) | Real `@x402/next` on all product routes; facilitator verify/settle; dual API-key path |
| [Agent API opportunities](./agent-api-opportunities.md) | HTML/clean screenshots, ShipPack/ShipVerify, money/business-days/QR decode; dual-rail x402; explicit non-goals |
| [Growth API + x402 commerce metrics](./growth-api-commerce-metrics.md) | Usage metrics dashboard: per-API catalog, x402 funnel, time series, render jobs |
| [Growth API key lifecycle metrics](./growth-api-key-metrics.md) | API key creation, activation funnel, key health, usage by key type |
| [Expansion revenue emails](./expansion-revenue-emails.md) | Usage-velocity expansion emails, deliverability compliance, 2-email sequence |
| [CWV pass on tool hubs](./cwv-tool-hubs-pass.md) | Hero LCP images, CLS skeletons, lightweight /tools shell, pSEO lazy islands |
| [Performance & assets](./performance-and-assets.md) | Full CWV + R2/CDN + LHCI track (Sep 2026) |
| [pSEO indexation engineering](./pseo-indexation-engineering.md) | Commercial sitemap, internal links, pilot gate, GSC alerts (Sep 2026) |
| [pSEO indexation P0 sprint](./pseo-indexation-p0-sprint.md) | Tail isolation, real link CI, link density, jitter halt (Sep 2026) |
| [pSEO T0 enrichment P0](./pseo-t0-enrichment-p0.md) | Leader enrich CLI, seed data points, crawled-not-indexed alerts (Sep 2026) |
| [pSEO benchmark Phase 0](./pseo-benchmark-phase0.md) | Remove jitter latency, pending benchmark UI, methodology page (Sep 2026) |
| [pSEO benchmark CI Phase 1](./pseo-benchmark-ci-phase1.md) | Weekly ForgeKit matrix CI, run artifacts, harness export (Sep 2026) |
| [pSEO benchmark zero-touch](./pseo-benchmark-zero-touch.md) | Auto-promote, weekly log GHA, sitemap resubmit, failure alerts (Sep 2026) |
| [pSEO BenchmarkTable + JSON-LD](./pseo-benchmark-table-jsonld.md) | Live benchmark section + ForgeKit Dataset schema on comparisons (Sep 2026) |
| [pSEO screenshot API benchmark hub](./pseo-benchmark-hub.md) | `/benchmarks/screenshot-api` authority page + methodology refresh (Sep 2026) |
| [pSEO benchmark corpus v1](./pseo-benchmark-corpus-v1.md) | Expand frozen corpus 3 → 10 URLs; gate corpus_changed skip (Sep 2026) |
| [pSEO ScreenshotOne benchmark adapter](./pseo-benchmark-screenshotone-adapter.md) | Live ScreenshotOne latency + promote to competitors.json (Sep 2026) |
| [Attested Evidence Packs MVP](./pseo-attested-evidence-packs-mvp.md) | Days 0–30: evidence API, RFC 3161, verify page, MCP (Sep 2026) |
| [Attested Evidence Packs packaging](./pseo-attested-evidence-packs-packaging.md) | Days 31–60: dashboard, cert QR, expiry tombstones, docs playground (Sep 2026) |
| [Attested Evidence Packs monetize](./pseo-attested-evidence-packs-monetize.md) | Days 61–90 eng: Stripe add-ons, `/evidence`, admin ops, WACZ defer (Sep 2026) |
| [IndexNow deploy integration](./indexnow-deploy-integration.md) | Deploy-time hub pings, GHA trigger, Bing WMT ops runbook (Sep 2026) |
| [Visual taste restyle](./visual-taste.md) | Quiet dark developer-tool UI: IBM Plex, ink tokens, product hero, shared shells |
| [Markdown for Agents](./markdown-for-agents.md) | `Accept: text/markdown` content negotiation on public pages |
| [API Catalog (RFC 9727)](./api-catalog-rfc9727.md) | `/.well-known/api-catalog` linkset for automated API discovery |
| [Link headers (RFC 8288)](./link-headers.md) | Homepage `Link` headers for agent discovery (`api-catalog`, `service-desc`, `service-doc`, `describedby`) |
| [Auth.md discovery](./auth-md.md) | `/auth.md` + OAuth PRM/AS metadata; GitHub signup → API key (discovery only) |
| [Google SEO & Quality APIs Research](./google-seo-apis-research.md) | Comprehensive programmatic inventory, parameters, quotas, and feasibility planner for a 1,500-page pSEO site |
| [Stripe billing (production)](./stripe-billing-production.md) | Catalog setup, Customer Portal, webhook, Vercel env vars, dashboard billing UX (superseded) |
| [Prepaid billing (PAYG)](./prepaid-billing-payg.md) | Credit packs, auto-refill, balance RPCs, one-time signup grant |
| [Agent Ship Verification](./agent-ship-verification.md) | SSRF hardening, ship-bundle, verify v2, x402 MCP transport, analytics, legal (Sep 2026) |
| [Discoverability Phase 0](./discoverability-phase0.md) | Well-known URIs, MCP server-card, x402 Bazaar extension, privacy, robots, agent-skills |
| [Discoverability Phase 1](./discoverability-phase1.md) | P0 MCP listings, homepage honesty, signup hygiene, x402 playground gate |
| [Discoverability Phase 1 ops closeout](./discoverability-phase1-ops-closeout.md) | Web Analytics + markdown L4 bypass verified; Show HN draft ready (Sep 2026) |
| [CDP Bazaar indexing](./cdp-bazaar-indexing.md) | Prod CDP settlements; all 11 routes in merchant catalog (Sep 2026) |
| [App-wide perf roadmap](./app-wide-perf-roadmap.md) | Proxy scoping, deferred shell, streaming pSEO, hub prefetch, CWV tooling |
| [GTM messaging pivot](./gtm-messaging-pivot.md) | API-first homepage, pricing honesty, Show HN draft |
| [Integration starters](./integration-starters.md) | Next.js, Express, FastAPI copy-paste examples |
| [Link preview extraction](./link-preview-extraction.md) | Metascraper-level fields, JSON-LD/Twitter/canonical |
| [Screenshot benchmark OSS](./screenshot-benchmark-oss.md) | Reproducible latency harness for comparison pages |
| [Show HN dataset](./hn-show-dataset.md) | Algolia chronological sample + fetch script |

## Verification commands (pSEO)

```bash
npm run pseo:seed -- --dry-run   # bundle counts only
npm run pseo:orphan-check        # T0 link graph ≥3 inbound
npm run pseo:link-density        # T0 spoke density report
npm run build                    # static generation from JSON
```

## Database counts (after seed)

| Table | Expected |
|-------|----------|
| `pages` | ~1,421 |
| `competitors` | 12 |
| `page_data_points` | ~7,900+ |
| `page_links` | ~4,900+ (pSEO targets only; editorial `/docs`, `/tools/*` excluded) |
