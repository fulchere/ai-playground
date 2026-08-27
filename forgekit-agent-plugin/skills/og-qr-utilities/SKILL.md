---
name: og-qr-utilities
description: Generate OG images and QR codes via ForgeKit — supports x402 USDC on Base
---

# og-qr-utilities

Open Graph images and QR codes without spinning up local renderers.

## MCP tools

- `generate_og` — social preview images
- `generate_qr` — QR codes (PNG/SVG)

## REST (x402-friendly)

```bash
# QR — x402 or API key
curl -X POST https://useforgekit.dev/api/v1/qr \
  -H "Content-Type: application/json" \
  -d '{"data":"https://useforgekit.dev","size":256}'

# OG — x402 or API key
curl -X POST https://useforgekit.dev/api/v1/og \
  -H "Content-Type: application/json" \
  -d '{"title":"Hello","description":"ForgeKit"}'
```

On `402 Payment Required`, follow x402 flow (USDC on Base). See `/.well-known/x402.json`.

## Auth

- **No account:** x402 USDC on Base for QR and OG
- **API key:** all MCP tools + REST
