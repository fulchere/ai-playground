# Discoverability Phase 1 — exit record

**Shipped:** 2026-08-29  
**Gate:** [phase1-exit-audit.md](../ops/phase1-exit-audit.md)

---

## P0 listings

| Channel | Status | Verification |
|---------|--------|--------------|
| Official MCP Registry | Live | `dev.useforgekit/forgekit` — `./scripts/discovery/verify-phase1-gates.sh` |
| Smithery | Live | https://smithery.ai/servers/@fulcherethan/forgekit — 11 tools |
| Glama | Partial | Ownership verified; run connector health test with sandbox API key |
| cursor.directory | Live | https://cursor.directory/plugins/forgekit |

---

## Engineering

| Item | Status |
|------|--------|
| `forgekit-agent-plugin` public + `v1.0.0` | `fulchere/forgekit-agent-plugin` |
| `/docs` MCP install snippets | Cursor, Claude, VS Code |
| `/.well-known/glama.json` | 200 |
| isitagentready | Level 5 |
| CDP Bazaar | Code shipped; settlements required for `bazaarExtension.found` |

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
| AgentNDX | Pending manual submit |
| mcp.so | Deferred (paid $39) |
| PulseMCP | Auto-ingest from Registry — verify by Day 7 |

---

## Remaining before Show HN

1. Glama connector **Healthy** (add sandbox API key in dashboard)
2. CDP Bazaar: run QR + OG settlements with CDP facilitator (`./scripts/discovery/verify-cdp-bazaar.sh`)
3. Enable Vercel Web Analytics in project settings
4. Entity batch: G2 + AlternativeTo + SaaSHub + `ops@` email routing
5. AgentNDX submit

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
