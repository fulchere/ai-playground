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

- [ ] Status **Healthy**
- [ ] Tools introspected (11)
- [ ] Connector claimed via glama.json email match
- [ ] Badge embeddable (for awesome-mcp-servers PR, Week 2)

---

## Status

- [ ] Connector submitted
- [ ] Healthy + claimed
