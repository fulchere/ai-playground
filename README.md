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
- Supabase (GitHub OAuth, profiles, API keys, usage tracking)
- Stripe Checkout (credit packs) + optional auto-refill
- Vercel Analytics + Speed Insights

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Environment variables

See [`.env.example`](.env.example). Required for full functionality:

- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, price IDs from setup script
- `BROWSERLESS_URL` + `BROWSERLESS_TOKEN` (optional, for screenshot/PDF in production)

### Supabase + GitHub OAuth setup

```bash
# 1. Apply migrations (profiles, triggers, RLS)
npm run db:push

# 2. Print GitHub OAuth + Supabase dashboard checklist
npm run auth:setup

# 3. Sync env vars to Vercel and redeploy
npm run pseo:setup-vercel-env
npx vercel --prod

# 4. Verify auth configuration
npm run auth:test
```

**GitHub OAuth App callback URL** (not your app domain):

`https://<project-ref>.supabase.co/auth/v1/callback`

Enable GitHub in **Supabase Dashboard → Authentication → Providers**. Set **Site URL** to `https://useforgekit.dev` and add redirect URLs for `/auth/callback`.

Full checklist: [docs/done/github-oauth-auth.md](docs/done/github-oauth-auth.md)

### Stripe setup

Production checklist: [docs/done/stripe-billing-production.md](docs/done/stripe-billing-production.md)

```bash
npm run stripe:setup-catalog   # products, prices, meter
npm run stripe:setup-billing   # webhook + Customer Portal via API
npm run stripe:verify-env
node scripts/setup-vercel-env.mjs
npx vercel --prod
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

## Deploy to Vercel

```bash
vercel
```

Set all env vars from `.env.example` in the Vercel dashboard. `vercel.json` includes CORS headers for API routes.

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
    pricing.ts       # Tier definitions
    stripe/          # Billing + meters
    supabase/        # SSR clients
supabase/migrations/
scripts/setup-stripe-catalog.ts
```
