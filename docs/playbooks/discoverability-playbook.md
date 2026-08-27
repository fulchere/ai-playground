# Discoverability playbook

Evergreen strategy for human and agent discovery. **Status** lives in [`docs/todo/discoverability.md`](../todo/discoverability.md) (Phase 0) and [`docs/todo/discoverability-backlog.md`](../todo/discoverability-backlog.md) (Phases 1–7).

## Phase 0 — Unblock everything

Prerequisites before directory blitz, paid ads, or pSEO prune.

| Track | Runbook | Eng shipped |
|-------|---------|-------------|
| Indexation | [indexation-week-1.md](../ops/indexation-week-1.md) | Crons + dashboard |
| Well-known URIs | [well-known-uris-checklist.md](../ops/well-known-uris-checklist.md) | server-card, mcp.json, agent-skills, x402.json |
| x402 Bazaar | [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md) | `@x402/extensions`, per-route discovery |
| Entity profiles | [entity-profiles-checklist.md](../ops/entity-profiles-checklist.md) | `/privacy`, copy kit |
| AI crawlers | [ai-crawler-geo-checklist.md](../ops/ai-crawler-geo-checklist.md) | `robots.ts` search-bot group |
| AgentMail ops | [discoverability.md](../todo/discoverability.md) | `forgekitagentic@agentmail.to` |

### Phase 0 exit criteria

1. isitagentready ≥ Level 4
2. MCP Registry published (`dev.useforgekit/forgekit`)
3. CDP Bazaar settlements on x402 routes
4. G2 + AlternativeTo + SaaSHub submitted
5. Indexation baseline logged; ≥50% before Phase 5 paid

## Phase 1 — Agent/MCP distribution (after Phase 0)

Official MCP Registry → Smithery → Glama → cursor.directory → secondary directories. AgentNDX, x402-list, agent plugin repo.

## Phase 2 — API marketplaces

Postman, APIs.guru, RapidAPI, Zapier, n8n, Supabase catalog.

## Phase 3 — Content & benchmarks

Open benchmark repo, GEO retrofits, comparison hub schema.

## Phase 4 — Launch

Show HN → Product Hunt → Reddit agent angle.

## Phase 5 — Paid (gated)

Google Search + retargeting after ≥50% indexation.

## Phase 6 — Affiliates

Rewardful/Tolt 20–25% × 12mo.

## Verification commands

```bash
# Well-known URIs
curl -s https://useforgekit.dev/.well-known/mcp/server-card.json | jq .serverInfo.name
curl -s https://useforgekit.dev/.well-known/agent-skills/index.json | jq .skills[].name
curl -s https://useforgekit.dev/.well-known/x402.json | jq .services[0]

# MCP auth probe (expect 401)
curl -s -o /dev/null -w "%{http_code}" -X POST https://useforgekit.dev/mcp \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"initialize","id":1}'

# isitagentready
curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  -d '{"url":"https://useforgekit.dev"}'

# CDP Bazaar validate (post-deploy + CDP keys)
curl -X POST https://api.cdp.coinbase.com/platform/v2/x402/validate \
  -H "Content-Type: application/json" \
  -d '{"resource":"https://useforgekit.dev/api/v1/qr?data=https://example.com","method":"GET"}'
```

## Cost guardrails

- Do not scale paid ads before ≥50% GSC indexation
- Do not submit MCP directories before server-card + Registry publish
- PayAI facilitator does not index CDP Bazaar — use CDP keys in prod
