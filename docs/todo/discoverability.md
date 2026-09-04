# Discoverability - Phase 0 (Ops tracker)

**Backlog (Phases 1–7):** [discoverability-backlog.md](./discoverability-backlog.md)  
**Phase 1 (shipped):** [discoverability-phase1.md](../done/discoverability-phase1.md) · [ops closeout](../done/discoverability-phase1-ops-closeout.md)  
**Engineering shipped Aug 27, 2026:** [discoverability-phase0.md](../done/discoverability-phase0.md)  
**Indexation engineering shipped Sep 1, 2026:** [pseo-indexation-engineering.md](../done/pseo-indexation-engineering.md)

Phase 0 **engineering is shipped**. Remaining work is **ops** (indexation, entity profiles, Otterly) plus Phase 1 directory gates. **CDP Bazaar indexing shipped** 2026-09-04 — [cdp-bazaar-indexing.md](../done/cdp-bazaar-indexing.md).

---

## Agent ops inbox (verified)

**Inbox:** `forgekitagentic@agentmail.to`  
**API key:** `AGENTMAIL_API_KEY` in `.env.local`  
**Docs:** [AgentMail API](https://docs.agentmail.to)

---

## Phase 0A - Indexation (ops, **active**)

**Snapshot (2026-09-01):** 137 indexed · 928 discovered-not-indexed · **3.8%** impression index rate · publish **paused**

| Doc | Purpose |
|-----|---------|
| [indexation-week-3.md](../ops/indexation-week-3.md) | Current baseline + hub indexing checklist |
| [indexation-gates.md](../ops/indexation-gates.md) | Active holds (no paid, no prune, no expansion) |
| [indexation-week-4-decision.md](../ops/indexation-week-4-decision.md) | Prune prep + publish gate (week of 2026-09-15) |
| [directory-submissions-indexation.md](../ops/directory-submissions-indexation.md) | Postman, APIs.guru, StackShare, Crunchbase |
| [ops/README.md](../ops/README.md) | Weekly checklist |

### Weekly ops

- [ ] Monday: GSC Page Indexing + `/dashboard/pseo` segment table
- [ ] `npm run pseo:weekly-log` → paste into week-N log
- [ ] `npm run pseo:url-triage` when a template stalls
- [ ] Manual hub indexing (~10/day, 15 URLs) — [week-3 checklist](../ops/indexation-week-3.md#manual-hub-indexing-gsc-ui)
- [ ] Re-submit `sitemap.xml` in GSC after indexation deploys
- [x] Indexation engineering (sitemap, links, pilot gate, alerts) — Sep 2026
- [x] Indexation P0 sprint (tail isolation, real link CI, jitter halt, link density) — [pseo-indexation-p0-sprint.md](../done/pseo-indexation-p0-sprint.md) Sep 2026

### Gates (do not bypass)

| Gate | Status |
|------|--------|
| <50% impression index | **Publish paused** · no paid ads |
| ≥70% | Unlock prune pilot prep |
| ≥80% | Unlock i18n eval |

---

## Phase 0B - Agent-readiness (eng ✅ · ops open)

**Done record:** [discoverability-phase0.md](../done/discoverability-phase0.md)  
**Runbook:** [well-known-uris-checklist.md](../ops/well-known-uris-checklist.md)

| Task | Eng | Ops |
|------|-----|-----|
| `server-card.json`, fixed `mcp.json`, MCP 401 | ✅ | — |
| `agent-skills/index.json` + SKILL.md | ✅ | — |
| `x402.json` + `/.well-known/x402` | ✅ | — |
| `server.json` in repo | ✅ | [ ] DNS TXT + `mcp-publisher publish` |
| isitagentready ≥ Level 4 | — | [ ] Re-scan post-deploy |

---

## Phase 0C - x402 Bazaar (eng ✅ · ops ✅)

**Runbook:** [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md) · **Done:** [cdp-bazaar-indexing.md](../done/cdp-bazaar-indexing.md)

| Task | Eng | Ops |
|------|-----|-----|
| `@x402/extensions` + Bazaar extension code | ✅ | — |
| CDP keys in Vercel prod | — | ✅ |
| Settlements (11 routes) | — | ✅ 2026-09-04 |
| Merchant catalog + `npm run discovery:verify-bazaar` | — | ✅ |

Show HN does **not** require re-settling; keep payer funded for 30-day inactivity.

---

## Phase 0D - Entity profiles (ops)

**Runbook:** [entity-profiles-checklist.md](../ops/entity-profiles-checklist.md) · [entity-submission-tracker.md](../ops/entity-submission-tracker.md)

### Pre-flight

| Blocker | Status |
|---------|--------|
| `/privacy` + `/terms` | ✅ |
| Email routing `ops@` → AgentMail | ✅ |
| Logo PNG exports | [ ] |
| Copy kit | ✅ |

### Submissions

| Platform | Status |
|----------|--------|
| G2 | ✅ Approved 2026-08-29 |
| SaaSHub | ✅ Submitted — pending |
| AlternativeTo | ✅ Submitted — review queue |
| Crunchbase | [ ] |
| Wellfound | [ ] |
| StackShare | [ ] |
| Crozdesk | [ ] |
| G2 Digital Markets | [ ] |

- [ ] Complete remaining platforms (indexation authority: [directory-submissions-indexation.md](../ops/directory-submissions-indexation.md))
- [ ] Update G2 review URL in `src/app/docs/page.tsx` when slug confirmed

---

## Phase 0E - AI crawlers + GEO (eng ✅ · ops open)

**Runbook:** [ai-crawler-geo-checklist.md](../ops/ai-crawler-geo-checklist.md)

| Task | Status |
|------|--------|
| Explicit AI search crawler group in `robots.ts` | ✅ |
| Otterly Lite trial (15 prompts) | [ ] |
| GEO audit on `/`, `/tools/screenshot`, top comparisons | [ ] |

---

## Phase 0 exit criteria

| # | Criterion | Status |
|---|-----------|--------|
| 1 | GSC indexation baseline logged | ✅ [week-3](../ops/indexation-week-3.md) |
| 2 | Well-known URIs live | ✅ eng |
| 3 | MCP Registry published | [ ] ops |
| 4 | isitagentready ≥ Level 4 | [ ] ops |
| 5 | CDP Bazaar settlements | ✅ [done](../done/cdp-bazaar-indexing.md) |
| 6 | G2 + AlternativeTo + SaaSHub submitted | ✅ partial (3/3 submitted; reviews pending) |
| 7 | Privacy live | ✅ |
| 8 | Email routed to AgentMail | ✅ |
| 9 | AI crawlers in robots.ts | ✅ |

**Blockers to Phase 1 full blitz:** MCP Registry DNS (if still open), isitagentready L4 (✅ Level 5), markdown bypass secret on prod.

---

## Phase 0 cost (unchanged)

| Item | Cost |
|------|------|
| x402 test settlements | ~$0.50–5 USDC |
| Entity listings | $0–20 (AlternativeTo $5 optional) |
| Otterly Lite (3 mo) | ~$87 |
