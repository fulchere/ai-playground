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

- [x] Status **Healthy** — verified 2026-08-29 11:06 UTC (test profile: API Key + Bearer; 11 tools introspected)
- [x] Tools introspected (11)
- [x] Connector claimed via glama.json email match (ownership verified)
- [ ] Badge embeddable (for awesome-mcp-servers PR, Week 2)

---

## Infra (Glama health probe)

Glama's health check uses a non-browser HTTP client. Cloudflare **Browser Integrity Check** on `useforgekit.dev` returned 403 for `POST /mcp` without a browser-like User-Agent.

**Fix:** Cloudflare page rule on `*useforgekit.dev/mcp*` → Browser Integrity Check **Off** (zone `useforgekit.dev`).

**App fix (deployed):** `notifications/initialized` handler in `src/app/mcp/route.ts` — Glama sends this after `initialize`; without it the probe returned `-32601 Method not found`.

---

## Status

- [x] Connector exists at [glama.ai/mcp/connectors/dev.useforgekit/forgekit](https://glama.ai/mcp/connectors/dev.useforgekit/forgekit)
- [x] Healthy + claimed (sandbox API key in Glama test profile)
