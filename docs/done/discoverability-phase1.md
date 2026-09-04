# Discoverability Phase 1 - exit record

**Shipped:** 2026-08-29  
**Gate:** [phase1-exit-audit.md](../ops/phase1-exit-audit.md)

---

## P0 listings

| Channel | Status | Verification |
|---------|--------|--------------|
| Official MCP Registry | Live | `dev.useforgekit/forgekit` - `./scripts/discovery/verify-phase1-gates.sh` |
| Smithery | Live | https://smithery.ai/servers/@fulcherethan/forgekit - 11 tools |
| Glama | Live | Healthy; 11 tools; ownership verified |
| cursor.directory | Live | https://cursor.directory/plugins/forgekit |

---

## Engineering

| Item | Status |
|------|--------|
| `forgekit-agent-plugin` public + `v1.0.0` | `fulchere/forgekit-agent-plugin` |
| `/docs` MCP install snippets | Cursor, Claude, VS Code |
| `/.well-known/glama.json` | 200 |
| isitagentready | Level 5 |
| CDP Bazaar | Indexed (11/11) 2026-09-04 — [cdp-bazaar-indexing.md](./cdp-bazaar-indexing.md) |

---

## Conversion + honesty (post-distribution)

| Item | Status |
|------|--------|
| MCP-first homepage | Deployed |
| Fake testimonials removed | Yes |
| UsageCounter distinct users | Fixed in `public-stats.ts` |
| Auto API key on trusted signup | `createDefaultApiKeyForUser` + flash cookie |
| Trust-block dashboard banner | `/dashboard` + usage API |
| x402 402 without playground header | `X-ForgeKit-Playground` gate |

---

## P1 submissions

| Channel | Status |
|---------|--------|
| x402-list | Submitted 2026-08-29 (7-day review window) |
| MCP Server Hub | Submitted 2026-08-29 |
| AgentNDX | Submitted 2026-08-29 (≤48h review) |
| mcp.so | Deferred (paid $39) |
| PulseMCP | Auto-ingest from Registry - verify by Day 7 |

---

## Remaining before Show HN

1. ~~Glama connector **Healthy**~~ - verified 2026-08-29
2. ~~CDP Bazaar settlements~~ - [cdp-bazaar-indexing.md](./cdp-bazaar-indexing.md) (2026-09-04)
3. ~~Enable Vercel Web Analytics~~ - live; re-confirmed 2026-09-04 (68 visitors / 364 pageviews) — [vercel-analytics.md](../ops/vercel-analytics.md)
4. Entity batch: G2 + AlternativeTo + SaaSHub + `ops@` email routing — deferred to [discoverability-backlog.md](../todo/discoverability-backlog.md)
5. ~~AgentNDX submit~~ done 2026-08-29
6. ~~`VERCEL_AUTOMATION_BYPASS_SECRET` on prod~~ - Production secret present; markdown L4 verified 2026-09-04 — [markdown-for-agents.md](./markdown-for-agents.md)

### Ops closeout (2026-09-04)

| Item | Result |
|------|--------|
| Phase 1 todo blockers | Closed — todo file removed; deferred optionals in backlog |
| `verify-phase1-gates.sh` | 6/6 pass (tool count ≥11) |
| `discovery:verify-bazaar` | 5/5 pass |
| isitagentready | Level 5; markdown negotiation pass |
| Show HN | Copy-ready — [show-hn-draft.md](../ops/show-hn-draft.md) (human posts Tue–Thu 8–10 AM PT) |

**Still human / ongoing (not Phase 1 eng):** GSC hub indexing batch — [indexation-week-4.md](../ops/indexation-week-4.md); Show HN publish; weekly indexation under &lt;50% gate.

See [show-hn-draft.md](../ops/show-hn-draft.md).

---

## Verification commands

```bash
./scripts/discovery/verify-phase1-gates.sh
./scripts/discovery/verify-cdp-bazaar.sh   # after deploy + CDP settlements
curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://useforgekit.dev"}' | jq '.level'
```
