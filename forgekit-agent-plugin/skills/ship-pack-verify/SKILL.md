---
name: ship-pack-verify
description: Generate agent-readiness files (robots, llms.txt, sitemap) via ShipPack
---

# ship-pack-verify

ShipPack generates `robots.txt`, `sitemap.xml`, `llms.txt`, `ai.txt`, and a web manifest for a site.

## MCP

Tool: `ship_pack`

## REST

`POST https://useforgekit.dev/api/v1/ship-pack`

```bash
curl -X POST https://useforgekit.dev/api/v1/ship-pack \
  -H "Authorization: Bearer fk_live_..." \
  -H "Content-Type: application/json" \
  -d '{"name":"My App","url":"https://example.com"}'
```

## Verify output

After generation, probe:

1. `GET {url}/robots.txt`
2. `GET {url}/llms.txt`
3. `POST https://isitagentready.com/api/scan` with the site URL

## Auth

API key required. Registration flow: `https://useforgekit.dev/auth.md`
