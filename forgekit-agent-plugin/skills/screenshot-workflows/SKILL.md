---
name: screenshot-workflows
description: Capture website screenshots via ForgeKit REST or MCP
---

# screenshot-workflows

Capture full-page or viewport screenshots from URLs or HTML.

## MCP

Tool: `capture_screenshot`

Connect: `https://useforgekit.dev/mcp` with `Authorization: Bearer fk_live_...`

## REST

`POST https://useforgekit.dev/api/v1/screenshot`

```bash
curl -X POST https://useforgekit.dev/api/v1/screenshot \
  -H "Authorization: Bearer fk_live_..." \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","fullPage":true}'
```

## When to use

- Agent needs a visual of a live URL without local browser infra
- CI/docs pipelines that should not install Chromium
- Thumbnails for link previews or OG generation follow-ups

## Auth

- API key (Build tier): `Authorization: Bearer fk_live_...`
- x402: not on screenshot route today — use API key
