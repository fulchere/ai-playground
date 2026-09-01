# Agent directories submit

Day 2 submissions for agent-native discovery channels.

**Prerequisite:** CDP Bazaar settlement for x402-list auto-import ([x402-discovery-checklist.md](./x402-discovery-checklist.md)).

---

## AgentNDX

**URL:** https://agentndx.ai/submit

| Field | Value |
|-------|-------|
| Server Name | ForgeKit |
| GitHub URL | `https://github.com/fulchere/forgekit-agent-plugin` |
| Homepage | https://useforgekit.dev |
| Protocols | MCP + x402 |
| Contact | forgekitagentic@agentmail.to |

Review: ≤48h. Requires public GitHub repo.

---

## Agent Native Registry

No public form - email **alex@agentnativeregistry.com** with:

- Tool URL: https://useforgekit.dev
- MCP endpoint: https://useforgekit.dev/mcp
- x402 details: USDC on Base, `/.well-known/x402.json`
- OpenAPI: https://useforgekit.dev/openapi.json

Optional pre-score: `POST https://agentnativeregistry.com/api/score`

---

## x402-list

**URL:** https://x402-list.com/submit

**Prerequisite:** CDP Bazaar indexed (Week 0 gate #3). Manual submit accelerates auto-import.

```bash
curl -X POST https://x402-list.com/api/v1/submit \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://useforgekit.dev",
    "email": "forgekitagentic@agentmail.to",
    "service_name": "ForgeKit",
    "description": "Agent-native media utilities: screenshot, PDF, OG, QR, ShipPack. MCP at /mcp. x402 USDC on Base.",
    "website_url": "https://useforgekit.dev/docs",
    "category": "Compute",
    "endpoints": ["GET /api/v1/qr", "POST /api/v1/og", "POST /api/v1/screenshot"]
  }'
```

Review: 7-day window; 1 submission per email per 7 days.

**Note:** x402.org `partners-data` PR is **sunsetted** (mid-2026) - use CDP Bazaar + x402-list only.

---

## llms.txt directories

### llmstxt.site

https://llmstxt.site/submit - batch with [entity-copy-kit.md](./entity-copy-kit.md)

### llmstxt.info

https://llmstxt.info/submit/ - Standard (€0), 48h review; category **Entwickler-Tools**

---

## Days 3–5 - Secondary MCP directories

| Platform | URL | Notes |
|----------|-----|-------|
| mcp.so | https://mcp.so/submit | Remote hosted OK; needs GitHub repo URL |
| MCP Server Hub | https://mcpserverhub.net/submit | Low traffic; completist |
| PulseMCP | Auto from Registry | Email hello@pulsemcp.com if missing by Day 7 |

**Blocked:** MCPFind - requires published npm package.

---

## Week 2 deferrals

- [awesome-mcp-servers PR](https://github.com/punkpeye/awesome-mcp-servers) - after Glama claim + badge
- [awesome-copilot external plugin issue](https://github.com/github/awesome-copilot/issues/new?template=external-plugin.yml)
- [Claude plugin directory](https://claude.ai/admin-settings/directory/submissions/plugins/new) - 2–4 week review

---

## Status

| Platform | Submitted | Live |
|----------|-----------|------|
| AgentNDX | 2026-08-29 | pending review (≤48h) |
| x402-list | 2026-08-29 | pending review |
| llmstxt.site | 2026-09-01 | pending |
| llmstxt.info | | |
| mcp.so | | (paid $39 - defer) |
| MCP Server Hub | 2026-08-29 | pending |
| PulseMCP | auto | check registry ingest |
