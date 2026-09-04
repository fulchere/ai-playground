# Discoverability Phase 0 - engineering shipped

**Date:** 2026-08-27  
**Plan:** ForgeKit Discoverability Blitz Phase 0  
**Backlog:** [discoverability-backlog.md](../todo/discoverability-backlog.md)

## Shipped in code

### Well-known URIs (0B)

| Asset | Path |
|-------|------|
| MCP server card (SEP-1649) | `/.well-known/mcp/server-card.json` |
| MCP summary (fixed shape) | `/.well-known/mcp.json` |
| Agent skills index | `/.well-known/agent-skills/index.json` |
| Skill artifacts (5) | `/.well-known/agent-skills/{name}/SKILL.md` |
| x402 scanner manifest | `/.well-known/x402.json` + `/.well-known/x402` |
| SEP-2127 forward-compat | `/mcp/server-card` |
| api-catalog MCP linkset | `/.well-known/api-catalog` |
| OAuth PRM fix | `resource` = site origin |

**MCP auth:** `/mcp` returns **401** with RFC 9728 headers on unauthenticated `initialize` / `tools/call`. `tools/list` remains public.

**Shared tools:** `src/lib/mcp/tools.ts` - single source for `/mcp` and server-card.

### x402 Bazaar (0C)

- `@x402/extensions@^2.23.0` installed
- `bazaarResourceServerExtension` registered on `x402ResourceServer`
- Per-route `declareDiscoveryExtension` via `src/lib/x402/discovery.ts` (all 11 operations)
- `setup-vercel-env.mjs` omits `X402_FACILITATOR_URL` when CDP keys present

### Entity pre-flight (0D eng)

- `/privacy` and `/terms` pages + footer links
- [entity-copy-kit.md](../ops/entity-copy-kit.md)
- [email-routing.md](../ops/email-routing.md)

### AI crawlers (0E eng)

- Explicit AI search crawler group in `src/app/robots.ts` with repeated disallows

### MCP Registry (0B P2 prep)

- [server.json](../ops/mcp-registry/server.json) in repo - DNS TXT + `mcp-publisher publish` is manual ops

## Post-deploy ops (manual)

| Task | Runbook | Owner |
|------|---------|-------|
| Deploy to production | Vercel | Eng |
| Cloudflare email routing `ops@` → AgentMail | [email-routing.md](../ops/email-routing.md) | Ops |
| CDP keys in Vercel prod | [x402-discovery-checklist.md](../ops/x402-discovery-checklist.md) | ✅ Ops |
| CDP validate + settlements (11 routes) | [cdp-bazaar-indexing.md](./cdp-bazaar-indexing.md) | ✅ 2026-09-04 |
| MCP Registry DNS + publish | [well-known-uris-checklist.md](../ops/well-known-uris-checklist.md) | Ops |
| isitagentready re-scan ≥ Level 4 | [discoverability-playbook.md](../playbooks/discoverability-playbook.md) | Ops |
| Entity profile batch submit | [entity-profiles-checklist.md](../ops/entity-profiles-checklist.md) | Ops |
| Otterly Lite trial | [ai-crawler-geo-checklist.md](../ops/ai-crawler-geo-checklist.md) | Ops |
| Weekly indexation log | [indexation-week-1.md](../ops/indexation-week-1.md) | Ops |

## Verification (local / post-deploy)

```bash
npm run typecheck
npm run build

curl -s localhost:3000/.well-known/mcp/server-card.json | jq .serverInfo.name
curl -s localhost:3000/.well-known/agent-skills/index.json | jq '.skills | length'
node scripts/discovery/regenerate-skill-digests.mjs
```

## Files touched

- `src/lib/mcp/tools.ts`, `src/lib/mcp/server-card.ts`
- `src/lib/discovery/agent-skills.ts`, `src/lib/discovery/x402-manifest.ts`
- `src/lib/x402/server.ts`, `src/lib/x402/discovery.ts`, `src/lib/x402/with-paid-route.ts`
- `src/app/.well-known/**`, `src/app/mcp/route.ts`, `src/app/robots.ts`
- `src/app/privacy/page.tsx`, `src/app/terms/page.tsx`
- `docs/playbooks/discoverability-playbook.md`
