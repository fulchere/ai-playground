# Smithery publish

Publish ForgeKit to [Smithery](https://smithery.ai/new). Auth-gated servers use **server-card fallback** after 401 on live probe.

---

## CLI publish (recommended)

```bash
smithery auth login

smithery mcp publish "https://useforgekit.dev/mcp" -n @fulcherethan/forgekit \
  --config-schema '{
    "type": "object",
    "properties": {
      "forgekitApiKey": {
        "type": "string",
        "title": "ForgeKit API key",
        "description": "Bearer token (fk_live_...) from useforgekit.dev/dashboard",
        "format": "password",
        "writeOnly": true,
        "x-from": { "header": "forgekit-api-key" },
        "x-to": { "header": "Authorization" }
      }
    },
    "required": ["forgekitApiKey"],
    "additionalProperties": false
  }'
```

**Gate:** Listing shows **11 tools** before proceeding to Glama.

---

## Post-publish

1. Upload icon (ForgeKit logo PNG)
2. PATCH metadata: homepage `https://useforgekit.dev`, repositoryUrl `https://github.com/fulchere/forgekit-agent-plugin`
3. Settings → Verification for vendor badge

---

## WAF

If scan fails intermittently, allow `SmitheryBot/1.0` in Cloudflare WAF.

---

## Week 2 optimization

Target Smithery quality score ≥80:

- Complete README on listing
- Rich tool descriptions in server-card
- Config schema with clear `forgekitApiKey` mapping

---

## Status

- [x] Smithery publish succeeded (`@fulcherethan/forgekit`)
- [x] 11 tools visible
- [x] Config schema live
- [x] Icon + homepage set (Aug 28)
