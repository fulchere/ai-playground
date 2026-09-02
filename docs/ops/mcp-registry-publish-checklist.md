# MCP Registry publish & directory fan-out

**Prerequisites:** MCP tool descriptions shipped (`forgekit_*` names, annotations, return-value docs).

## 1. Official MCP Registry

```bash
# macOS: brew install openssl@3  (Ed25519 for mcp-publisher)
# DNS: add TXT at APEX useforgekit.dev (not subdomain)

npm i -g @modelcontextprotocol/mcp-publisher
mcp-publisher login dns --domain useforgekit.dev
mcp-publisher publish docs/ops/mcp-registry/server.json
```

Verify (source of truth — UI may lag):

```bash
curl -s 'https://registry.modelcontextprotocol.io/v0.1/servers?search=forgekit' | jq .
```

Or run: `./scripts/discovery/mcp-registry-publish.sh`

## 2. Directory fan-out (manual)

| Directory | Action |
|-----------|--------|
| **Smithery** | `smithery mcp publish https://useforgekit.dev/mcp -n dev.useforgekit/forgekit` |
| **Glama** | Ensure `/.well-known/glama.json` lists MCP endpoint |
| **mcp.so** | Web form: https://mcp.so |
| **Cline** | GitHub issue on awesome-mcp-servers + 400×400 PNG logo |

## 3. Post-publish

- [ ] x402 MCP transport verified (paid tools via `_meta["x402/payment"]`)
- [ ] Start Day 30/60/90 clock — see [ship-verify-implementation-plan.md](./ship-verify-implementation-plan.md)
