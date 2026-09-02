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

**Runner-ups (#4–#10):** [passive-income-runner-ups-playbook.md](../playbooks/passive-income-runner-ups-playbook.md)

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
4. **CWV pass on tool hubs** — shipped [done/cwv-tool-hubs-pass.md](../done/cwv-tool-hubs-pass.md); full track [done/performance-and-assets.md](../done/performance-and-assets.md)
5. **pSEO P2 remainder** — quarterly prune execute (≥70%), i18n eval, hub backlink campaign
6. **Growth P3** — expansion emails shipped; G2 paid tiers after ≥70% + 20 reviews

Move items to [`../done/`](../done/) when shipped and add a dated record file.
