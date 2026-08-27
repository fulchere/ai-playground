---
name: pdf-generation
description: Render HTML or URLs to PDF via ForgeKit REST or MCP
---

# pdf-generation

Generate PDFs from URLs or HTML strings.

## MCP

Tool: `generate_pdf`

## REST

`POST https://useforgekit.dev/api/v1/pdf`

```bash
curl -X POST https://useforgekit.dev/api/v1/pdf \
  -H "Authorization: Bearer fk_live_..." \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com","format":"A4"}'
```

## Options

- `url` or `html` (one required)
- `format`: A4, Letter, etc.
- `landscape`, `printBackground` as needed

## Auth

API key required (`fk_live_...`). See `https://useforgekit.dev/auth.md` for agent registration.
