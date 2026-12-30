# ForgeKit

Developer utility API platform for humans and AI agents: screenshots, PDFs, OG images, QR codes, link previews, and JSON validation.

## Features

- **6 utility APIs** under one credit pool
- **Web tools** with interactive ToolShell playground
- **REST API** (`/api/v1/*`) with API key auth, rate limiting, usage metering
- **MCP server** (`/mcp`) for AI agent discovery
- **x402 payments** on utility API routes (USDC on Base) — dual-path with API keys
- **Agent discovery**: `llms.txt`, `agent.json`, OpenAPI 3.1, `Accept: text/markdown` on public pages
- **Prepaid billing**: 1,000 free credits at signup + one-time credit packs; optional auto-refill

## Stack

- Next.js 16.3 + React 19.2 + Tailwind v4
- Local Postgres 18 on a Mac Studio (profiles, API keys, usage tracking, credit ledger)
- Direct GitHub OAuth (PKCE) + email magic links (Resend), HMAC session cookies
- Stripe Checkout (credit packs) + optional auto-refill
- First-party analytics (`/api/analytics/visit` + `app_events` table)

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Environment variables

See [`.env.example`](.env.example). Required for full functionality:

- `DATABASE_URL` (Studio Postgres; laptop dev uses the pg tunnel on `127.0.0.1:15432`)
- `SESSION_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, price IDs from setup script
- `BROWSERLESS_URL` + `BROWSERLESS_TOKEN` (optional, for screenshot/PDF in production)

### GitHub OAuth + database setup

```bash
# 1. Apply migrations to Postgres (laptop: via the Studio pg tunnel)
DATABASE_URL=postgres://fulcherollie@127.0.0.1:15432/ai_playground npm run db:apply

# 2. Print GitHub OAuth App checklist (callback: /api/auth/github/callback)
npm run auth:setup

# 3. Verify auth configuration
npm run auth:test
```

**GitHub OAuth App callback URL** (your app domain, not a Supabase host):

`https://useforgekit.dev/api/auth/github/callback` (plus `http://localhost:3000/api/auth/github/callback` for local dev).

Full migration runbook: [`docs/MIGRATION-STUDIO.md`](docs/MIGRATION-STUDIO.md).

### Stripe setup

Production checklist: [docs/done/stripe-billing-production.md](docs/done/stripe-billing-production.md)

```bash
npm run stripe:setup-catalog   # products, prices, meter
npm run stripe:setup-billing   # webhook + Customer Portal via API
npm run stripe:verify-env
# Then copy new env vars into the Studio shared/.env and redeploy (push to main).
```

## API endpoints

| Endpoint | Method | Credits |
|----------|--------|---------|
| `/api/v1/screenshot` | POST | 1.0 (async) |
| `/api/v1/pdf` | POST | 2.5 (async) |
| `/api/v1/og` | GET/POST | 0.5 |
| `/api/v1/qr` | GET/POST | 0.25 |
| `/api/v1/link-preview` | GET/POST | 0.5 |
| `/api/v1/json/validate` | POST | 0.5 |

Auth: `Authorization: Bearer fk_live_...`

## Deploy (Mac Studio)

Push to `main` (or dispatch `.github/workflows/deploy.yml`). A self-hosted
runner on the Studio builds the new release on an idle port, health-checks
`GET /api/health`, then switches Caddy. Production secrets live in
`/Users/fulcherollie/srv/ai-playground/shared/.env` (mode 600), never in git.
CORS headers for API routes are set in `src/proxy.ts`. See
[`docs/MIGRATION-STUDIO.md`](docs/MIGRATION-STUDIO.md).

## Project structure

See [`docs/README.md`](docs/README.md) for strategy playbooks, completed work, and backlog.

```
src/
  app/
    api/v1/          # REST API endpoints
    tools/           # Web UI tool pages
    mcp/             # MCP server
    llms.txt/        # Agent discovery
    .well-known/     # agent.json, mcp.json
  components/
    tools/ToolShell  # Interactive API playground
    pricing/         # Calculator + tier cards
  lib/
    api/             # Auth, middleware, rate limits, usage
    db/              # Postgres client + Supabase-shaped query layer
    pricing.ts       # Tier definitions
    stripe/          # Billing + meters
db/migrations/      # Sanitized Postgres migrations (from supabase/migrations/)
scripts/setup-stripe-catalog.ts
```
