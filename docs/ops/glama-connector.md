# Glama connector

Submit ForgeKit to [Glama MCP Connectors](https://glama.ai/mcp/connectors).

**Eng shipped:** `GET /.well-known/glama.json` with maintainer email for auto-claim.

---

## Submit

1. Add Server → Connector
2. **Name:** ForgeKit
3. **Description:** Agent-native developer utility API — hosted MCP, x402 pay-per-call (USDC on Base), no signup required.
4. **URL:** `https://useforgekit.dev/mcp`
5. **Sandbox API key:** `fk_live_...` test key — Glama does **not** pay x402 during scan

---

## glama.json claim

Route serves:

```json
{
  "$schema": "https://glama.ai/mcp/schemas/connector.json",
  "maintainers": [{ "email": "forgekitagentic@agentmail.to" }]
}
```

Claim auto-verifies when Glama account email matches (~minutes).

Verify:

```bash
curl -s https://useforgekit.dev/.well-known/glama.json | jq .
```

---

## Gate

- [ ] Status **Healthy** (registry listing still shows "Not tested" — run connector test with sandbox API key)
- [ ] Tools introspected (11)
- [x] Connector claimed via glama.json email match (ownership verified)
- [ ] Badge embeddable (for awesome-mcp-servers PR, Week 2)

---

## Status

- [x] Connector exists at [glama.ai/mcp/connectors/dev.useforgekit/forgekit](https://glama.ai/mcp/connectors/dev.useforgekit/forgekit)
- [ ] Healthy + claimed (add connector with `fk_live_...` key in Glama dashboard)
