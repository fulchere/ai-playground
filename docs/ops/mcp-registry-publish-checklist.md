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

## 2. Directory fan-out

### Smithery (CLI — installed in repo)

```bash
npm run discovery:smithery-auth    # opens browser; complete GitHub/Google sign-in
npm run discovery:smithery-publish # after auth succeeds
# or: ./scripts/discovery/smithery-publish.sh
```

Package: `@smithery/cli@^4.11.1` (devDependency).

### mcp.so (browser only — no installable CLI)

Cloudflare blocks automated submit. Use https://mcp.so/submit?type=server (Sign In → GitHub).

| Field | Value |
|-------|-------|
| Repository URL | `https://github.com/fulchere/forgekit-agent-plugin` (or main app repo if preferred) |
| Name | `ForgeKit` |
| Type | Remote hosted — endpoint `https://useforgekit.dev/mcp` |

Note: mcp.so may offer paid fast-track ($39) or free ticket queue — see form.

### Cline MCP Marketplace (GitHub issue — no CLI)

Repo: https://github.com/cline/mcp-marketplace/issues/new?template=mcp-server-submission.yml

| Field | Value |
|-------|-------|
| GitHub Repo URL | `https://github.com/fulchere/forgekit-agent-plugin` |
| Logo | `docs/ops/mcp-registry/forgekit-mcp-logo-400.png` (400×400 PNG) |
| MCP endpoint | `https://useforgekit.dev/mcp` |
| Install docs | README + `llms-install.md` in plugin repo |

Open with: `gh issue create --repo cline/mcp-marketplace --template mcp-server-submission.yml` (after logo ready).

### Glama

Ensure `/.well-known/glama.json` lists MCP endpoint (currently minimal — enrich after deploy).

## 3. Post-publish

- [ ] x402 MCP transport verified (paid tools via `_meta["x402/payment"]`)
- [ ] Start Day 30/60/90 clock — see [ship-verify-implementation-plan.md](./ship-verify-implementation-plan.md)
