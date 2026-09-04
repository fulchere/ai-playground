# Backlog

Work derived from playbooks that is **not yet done** or only partially implemented. Each file links back to the source playbook.

| Track | File | Priority |
|-------|------|----------|
| **Discoverability Phase 0** (ops) | [discoverability.md](./discoverability.md) | **P0** - indexation ramp + remaining Phase 0 ops |
| **Discoverability Phase 1** (ops remainder) | [discoverability-phase1.md](./discoverability-phase1.md) | **P0** - CDP Bazaar + Show HN blockers |
| **Discoverability Phases 2–7** (backlog) | [discoverability-backlog.md](./discoverability-backlog.md) | P1+ after Phase 1 exit |
| pSEO operations & phase 2 | [pseo-operations.md](./pseo-operations.md) | P0 ops; **P0 engineering shipped** Sep 2026 ([done](../done/pseo-indexation-p0-sprint.md)) |
| Growth & conversion (remainder) | [growth-and-conversion.md](./growth-and-conversion.md) | P3 scale only |
| **Monetization — agent ship verification** (#1) | [monetization-agent-ship-verification.md](./monetization-agent-ship-verification.md) | P1 after Phase 0 ops |
| **Monetization — pSEO compounding** (#2) | [monetization-pseo-compounding.md](./monetization-pseo-compounding.md) · [implementation plan](./monetization-pseo-compounding-implementation.md) | P0 gated on indexation |
| **Monetization — benchmark data product** (#3) | [monetization-benchmark-data.md](./monetization-benchmark-data.md) | P2 parallel track |

**Runner-ups (#4–#10 playbook):** [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md)

---

## New revenue portfolio (Sep 2026 research)

Thorough product plans from niche research (weird side hustles, AI agents, ecommerce, compliance, creators, visual QA, B2B packaging, 2026–28 predictions). **Build Top 3 first**; others are gated or parallel.

| Priority | Track | File | Notes |
|---------|-------|------|-------|
| **#1 / 10** | **Attested Evidence Packs** | [monetization-attested-evidence-packs.md](./monetization-attested-evidence-packs.md) | **Top 3** — Days 0–90 eng shipped ([mvp](../done/pseo-attested-evidence-packs-mvp.md), [packaging](../done/pseo-attested-evidence-packs-packaging.md), [monetize](../done/pseo-attested-evidence-packs-monetize.md)); design partners + revenue acceptance open |
| **#2 / 10** | **Agent Eyes Pack** | [agent-eyes-pack.md](./agent-eyes-pack.md) | **Top 3** — CU-ready MCP/REST/x402 |
| **#3 / 10** | **Agency white-label visual monitor** | [agency-white-label-visual-monitor.md](./agency-white-label-visual-monitor.md) | **Top 3** — share scheduler with #5/#8 |
| **#4 / 10** | Visual Diff API | [monetization-visual-diff-api.md](./monetization-visual-diff-api.md) | After Top 3 / CI demand |
| **#5 / 10** | MAP + Listing Sentry | [monetization-map-listing-sentry.md](./monetization-map-listing-sentry.md) | Gated on Evidence Packs |
| **#6 / 10** | Live Embed + Social Cards | [monetization-live-embed-social-cards.md](./monetization-live-embed-social-cards.md) | Capacity after #1–#3 |
| **#7 / 10** | FTC Disclosure Archive | [monetization-ftc-disclosure-archive.md](./monetization-ftc-disclosure-archive.md) | Gated on Evidence Packs + agencies |
| **#8 / 10** | Weird vertical sentries | [monetization-weird-vertical-sentries.md](./monetization-weird-vertical-sentries.md) | JobReceiptSentry first; thin skins on AEP |
| **#9 / 10** | Enterprise Media Kit SLA | [monetization-enterprise-media-kit-sla.md](./monetization-enterprise-media-kit-sla.md) | Operationalizes runner-ups #4+#6 |
| **#10 / 10** | Attested Agent Receipt | [monetization-attested-agent-receipt.md](./monetization-attested-agent-receipt.md) | **2027 horizon** — gated on #1 + #2 |

**Sequencing:** Evidence Packs + Agent Eyes (0–30d) → Agency Monitor (30–90d) → Dispute/MAP verticals (90–180d) → Agent Receipt (post-prereq, 2027).

---

## Indexation snapshot (2026-09-02)

| Metric | Value | Gate |
|--------|-------|------|
| Page Indexing: indexed | **137** (~13%) | — |
| Discovered — not indexed | **928** | Decreasing = healthy |
| Impression index rate (28d) | **2.7–3.8%** | Pause publish / paid at **<50%** |
| Pages with impressions | **38** | Pilot gate metric |
| T0 link density (local CI) | **0 below 3 inbound** | `npm run pseo:link-density` |

**Ops:** [indexation-week-4.md](../ops/indexation-week-4.md) · [indexation-gates.md](../ops/indexation-gates.md) · [directory-submissions-indexation.md](../ops/directory-submissions-indexation.md)

**Engineering shipped:** [pseo-indexation-p0-sprint.md](../done/pseo-indexation-p0-sprint.md) (2026-09-02)

**Manual this week:** GSC hub indexing (15 URLs, ~10/day) — [week-4 log](../ops/indexation-week-4.md)

## Suggested order

1. **Indexation ops** — weekly [ops/README.md](../ops/README.md); hub manual indexing; `npm run pseo:weekly-log` + `npm run pseo:url-triage` + `npm run pseo:link-density`; directory submissions (Postman, GitHub org, APIs.guru, StackShare, Crunchbase)
2. **Discoverability Phase 1 Week 0 gates** — markdown L4, MCP Registry DNS, CDP Bazaar settlements — [discoverability-phase1.md](./discoverability-phase1.md)
3. **Hold until ≥50% impression index** — paid ads, corpus expansion, prune execute ([indexation-gates.md](../ops/indexation-gates.md))
4. **New revenue Top 3 (parallel, not indexation-gated)** — Evidence Packs + Agent Eyes + Agency Monitor
5. **CWV pass on tool hubs** — shipped [done/cwv-tool-hubs-pass.md](../done/cwv-tool-hubs-pass.md); full track [done/performance-and-assets.md](../done/performance-and-assets.md)
6. **pSEO P2 remainder** — quarterly prune execute (≥70%), i18n eval, hub backlink campaign
7. **Growth P3** — expansion emails shipped; G2 paid tiers after ≥70% + 20 reviews

Move items to [`../done/`](../done/) when shipped and add a dated record file.
