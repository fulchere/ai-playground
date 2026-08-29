# Well-known URIs checklist (Phase 0B)

Verified Aug 2026 via [Well-known URIs research](cc551842-f7cb-4d41-9aa1-9b5a2e8d5324).

**Live baseline:** [isitagentready.com](https://isitagentready.com) **Level 2 (Bot-Aware)** on `https://useforgekit.dev`. Target: **Level 4+**.

**Scan API:** `POST https://isitagentready.com/api/scan` with `{"url":"https://useforgekit.dev"}`

---

## Already passing (no build)

| Check | Path |
|-------|------|
| apiCatalog | `/.well-known/api-catalog` (RFC 9727) |
| oauthDiscovery | `/.well-known/oauth-authorization-server` |
| authMd | `/auth.md` |
| x402 | Live 402 responses on product routes |
| llms.txt, agent.json, OpenAPI, /mcp | Core discovery |

---

## Implementation priority

| Priority | Work item | Effort | Unblocks |
|----------|-----------|--------|----------|
| **P0** | `/.well-known/mcp/server-card.json` (static tools + auth) | ~2h | Smithery, Glama, isitagentready MCP |
| **P0** | Fix `/.well-known/mcp.json` shape (`serverInfo.name`) | ~30m | isitagentready fallback |
| **P0** | MCP returns **401** (not 403) on unauth probe | ~30m | Smithery scan |
| **P1** | `/.well-known/agent-skills/index.json` + SKILL.md files + digest script | ~4h | isitagentready agentSkills |
| **P1** | `/.well-known/x402.json` + `/.well-known/x402` (dual path) | ~2h | Community scanners, x402-list |
| **P1** | api-catalog: add MCP linkset entry | ~30m | Cross-discovery |
| **P2** | MCP Registry: DNS TXT + `server.json` + publish | ~4h ops | Official registry, PulseMCP |
| **P2** | Forward-compat `/mcp/server-card` + catalog.json | ~1h | SEP-2127 clients |
| **P2** | Fix oauth PRM `resource` field for isitagentready | ~30m | oauthProtectedResource check |

**Fastest path to Level 4:** P0 MCP fixes → P1 agent-skills → oauth PRM fix.

---

## 1. `/.well-known/mcp/server-card.json` (P0)

**Spec:** [SEP-1649](https://github.com/modelcontextprotocol/modelcontextprotocol/issues/1649), [Smithery publish docs](https://smithery.ai/docs/build/publish)

**isitagentready probe order:** `server-card.json` → `server-cards.json` → `mcp.json`

**Requirements:**
- Public 200, no auth (metadata only)
- Static `tools[]` with `name`, `description`, `inputSchema` - reuse `TOOLS` from `src/app/mcp/route.ts`
- `authentication.required: true`, `schemes: ["bearer"]`
- `transport.type: "streamable-http"`, `endpoint: "/mcp"`
- Headers: `Cache-Control: public, max-age=3600`, `Access-Control-Allow-Origin: *`

**Minimal shape:**
```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
  "version": "1.0",
  "protocolVersion": "2025-06-18",
  "serverInfo": { "name": "dev.useforgekit/forgekit", "title": "ForgeKit", "version": "1.1.0" },
  "description": "Developer utility MCP: screenshots, PDFs, OG, QR, link preview, JSON validate, ShipPack.",
  "websiteUrl": "https://useforgekit.dev/docs",
  "transport": { "type": "streamable-http", "endpoint": "/mcp" },
  "authentication": {
    "required": true,
    "schemes": ["bearer"],
    "instructions": "Authorization: Bearer fk_live_... OR x402 USDC. See https://useforgekit.dev/auth.md"
  },
  "tools": [ /* static from TOOLS array */ ]
}
```

- [ ] Create route at `src/app/.well-known/mcp/server-card.json/route.ts`
- [ ] Generate tools from shared `TOOLS` constant

---

## 2. Fix `/.well-known/mcp.json` (P0)

Current `{ mcpServers: { forgekit: … } }` shape **fails** isitagentready. Needs:

```json
{
  "serverInfo": { "name": "ForgeKit", "version": "1.1.0" },
  "description": "Developer utility APIs for AI agents",
  "url": "https://useforgekit.dev/mcp",
  "transport": { "type": "streamable-http" },
  "capabilities": { "tools": true }
}
```

- [ ] Update `src/app/.well-known/mcp.json/route.ts`

---

## 3. MCP 401 on unauthenticated probe (P0)

Smithery/Glama scan `/mcp` after reading card. Must return **401** (not 403) when no auth.

- [ ] Verify/fix in `src/app/mcp/route.ts`

---

## 4. `/.well-known/agent-skills/index.json` (P1)

**Spec:** [Cloudflare Agent Skills Discovery v0.2](https://github.com/cloudflare/agent-skills-discovery-rfc)

**Schema:** `https://schemas.agentskills.io/discovery/0.2.0/schema.json`

Each entry requires: `name`, `type` (`skill-md`), `description`, `url`, `digest` (`sha256:{64 hex}`)

**Initial skills:**
- `forgekit-screenshot`, `forgekit-ship-pack`, `link-headers`, `auth-md`, `markdown-negotiation`
- Later: `pdf-generation`, `og-qr-utilities`, `ship-pack-verify` (plugin bundle)

Each skill needs hosted `SKILL.md` with YAML frontmatter + digest build script.

- [ ] Create index route + skill artifact routes
- [ ] Add digest regeneration script (on skill edit)

---

## 5. `/.well-known/x402.json` (P1)

**No ratified standard** - community scanner manifest. Serve **identical JSON** at both:
- `/.well-known/x402.json`
- `/.well-known/x402`

Derive from `agent.json` x402 block + `X402_PRICES`. Include `services[]` with `endpoint`, `method`, `price_usdc`, `network`, `owner`.

**Note:** `agent.json` x402 block ≠ scanner manifest - keep both. CDP Bazaar indexes from 402 responses (Phase 0C), not x402.json.

- [ ] Create dual routes
- [ ] Include `forgekitagentic@agentmail.to` in `owner.contact`

---

## 6. MCP Official Registry (P2)

**Namespace:** `dev.useforgekit/forgekit`  
**Auth:** DNS TXT on `useforgekit.dev`

```bash
openssl genpkey -algorithm Ed25519 -out mcp-registry-key.pem
PUBLIC_KEY="$(openssl pkey -in mcp-registry-key.pem -pubout -outform DER | tail -c 32 | base64)"
# Add: useforgekit.dev. IN TXT "v=MCPv1; k=ed25519; p=${PUBLIC_KEY}"

PRIV_HEX="$(openssl pkey -in mcp-registry-key.pem -noout -text | grep -A3 'priv:' | tail -n +2 | tr -d ' :\n')"
mcp-publisher login dns --domain=useforgekit.dev --private-key="$PRIV_HEX"
mcp-publisher validate server.json
mcp-publisher publish server.json
```

**server.json** uses `remotes` (no npm package needed for remote-only):

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
  "name": "dev.useforgekit/forgekit",
  "title": "ForgeKit",
  "version": "1.1.0",
  "websiteUrl": "https://useforgekit.dev",
  "remotes": [{
    "type": "streamable-http",
    "url": "https://useforgekit.dev/mcp",
    "headers": [{ "name": "Authorization", "description": "API key", "isRequired": false, "isSecret": true }]
  }]
}
```

Refs: [MCP Registry quickstart](https://modelcontextprotocol.io/registry/quickstart), [DNS auth](https://modelcontextprotocol.io/registry/authentication)

- [ ] Add `server.json` to repo
- [ ] DNS TXT record in Cloudflare
- [ ] Validate + publish

---

## 7. isitagentready live scorecard

| Check | Status | Fix |
|-------|--------|-----|
| apiCatalog | ✅ | - |
| mcpServerCard | ❌ | P0 server-card + mcp.json |
| agentSkills | ❌ | P1 index + SKILL.md |
| oauthDiscovery | ✅ | - |
| oauthProtectedResource | ❌ | PRM `resource` must match scanned origin |
| authMd | ✅ | - |
| x402 | ✅ | - |
| markdownNegotiation | ❌ | Separate track (markdown-for-agents) |

---

## MCP path compatibility (ship all for max reach)

| Path | Audience | Status |
|------|----------|--------|
| `/.well-known/mcp/server-card.json` | Smithery, isitagentready (1st probe) | ❌ |
| `/.well-known/mcp.json` | isitagentready (3rd probe) | ⚠️ wrong shape |
| `/mcp/server-card` | SEP-2127 forward-compat | ❌ optional P2 |
| `/.well-known/mcp/catalog.json` | Multi-server discovery | ❌ optional P2 |

---

## Optional api-catalog enhancement (P1)

Add second linkset entry for MCP:

```json
{
  "anchor": "https://useforgekit.dev/mcp",
  "service-desc": [
    { "href": "https://useforgekit.dev/.well-known/mcp/server-card.json", "type": "application/json" }
  ]
}
```

---

## Exit verification

- [ ] isitagentready ≥ Level 4
- [ ] `curl -s https://useforgekit.dev/.well-known/mcp/server-card.json | jq .serverInfo.name`
- [ ] MCP Registry search returns `dev.useforgekit/forgekit`
