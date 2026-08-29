# MCP Registry publish

Publish `dev.useforgekit/forgekit` to the [Official MCP Registry](https://modelcontextprotocol.io/registry/quickstart).

**Manifest:** [mcp-registry/server.json](./mcp-registry/server.json)  
**Script:** `scripts/discovery/mcp-registry-publish.sh`

---

## Prerequisites

- [x] `description` in server.json ≤100 chars (current file is compliant)
- [x] Production MCP live at `https://useforgekit.dev/mcp` (401 on unauth initialize)
- [x] `server-card.json` lists 11 tools

---

## Steps

### 1. Generate Ed25519 keypair

```bash
mcp-publisher keygen
# Save private key hex securely; note public key for DNS
```

### 2. DNS TXT record (Cloudflare)

```
useforgekit.dev. IN TXT "v=MCPv1; k=ed25519; p=${PUBLIC_KEY}"
```

Wait for propagation (usually minutes).

### 3. Login + publish

```bash
export MCP_REGISTRY_PRIVATE_KEY_HEX="<private-key-hex>"
./scripts/discovery/mcp-registry-publish.sh
```

Or manually:

```bash
mcp-publisher login dns --domain=useforgekit.dev --private-key="$MCP_REGISTRY_PRIVATE_KEY_HEX"
mcp-publisher validate docs/ops/mcp-registry/server.json
mcp-publisher publish docs/ops/mcp-registry/server.json
```

### 4. Verify

```bash
curl -s "https://registry.modelcontextprotocol.io/v0.1/servers?search=dev.useforgekit%2Fforgekit" | jq .
```

Publish is **instant** (no approval queue). PulseMCP/Glama ingest via ETL in hours–7 days.

---

## Status

- [x] DNS TXT live
- [x] `mcp-publisher publish` succeeded (2026-08-27)
- [x] Registry API returns entry (`dev.useforgekit/forgekit`)
