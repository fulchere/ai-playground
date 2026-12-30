# ForgeKit on the Mac Studio (off Vercel + Supabase)

ai-playground (ForgeKit) runs the same way as personal-site, elana-site, and
geo-inform: Next.js `next start` on the Studio behind Caddy + Cloudflare
Tunnel, with local Postgres 18. See `assistant/docs/HANDOFF.md` for the
household stack and `assistant/studio/bin/` for the deploy scripts.

## Target state

| Piece | Value |
|---|---|
| Public URL | `https://useforgekit.dev` (www too), Cloudflare Tunnel `studio-sites` |
| App ports | live/idle `3400` / `3401`, loopback only |
| Preview | `127.0.0.1:8083` and Tailscale `:8083` (http, via Caddy) |
| Database | `ai_playground` on Studio Postgres `127.0.0.1:5432` |
| Laptop dev DB | tunnel `127.0.0.1:15432` (`com.fulcher.pg-tunnel`) → Studio |
| Runner | self-hosted GitHub Actions runner `studio-ai-playground` |
| Secrets | `srv/ai-playground/shared/.env` (mode 600), copied to `.env.production` before build |
| Backups | nightly `pg-dump-sites.sh` (03:15) → `srv/ai-playground/shared/backups/` |

## What changed in code

- **Data layer:** `src/lib/db.ts` (`postgres` client, `DATABASE_URL`) and
  `src/lib/db/client.ts` (Supabase-shaped `from()`/`rpc()` shim over raw
  Postgres, modeled on geo-inform). `src/lib/db/service.ts` replaces
  `@supabase/supabase-js` service-role calls. No browser code touches the DB.
- **Schema:** `db/migrations/` — the 30 Supabase migrations sanitized by
  `scripts/db/sanitize-migrations.mjs` (RLS/roles dropped, `auth.users` FKs
  repointed to a local `public.users`, `handle_new_user` and the two
  `protect_*` triggers removed) plus `20250825000000_users.sql`
  (`users`, `magic_link_tokens`, `app_events`). Apply with
  `npm run db:apply` (uses `DATABASE_URL`).
- **Auth:** direct GitHub OAuth with PKCE (`/api/auth/github` →
  `/api/auth/github/callback`) and Resend magic links
  (`/api/auth/magic-link` → `/auth/callback?token=`). Sessions are HMAC
  cookies (`src/lib/auth/session-cookie.ts`, `SESSION_SECRET`, 30 days,
  Secure only over https). `proxy.ts` validates the cookie; admin
  authorization is enforced in `requireSessionAdmin()`.
- **Analytics:** `@vercel/analytics`/`speed-insights` removed.
  `trackGrowthEvent` posts to `/api/analytics/event` → `app_events`.
  Visitor geo uses Cloudflare headers (`cf-ipcountry`, `cf-region-code`,
  `cf-ipcity`, `cf-connecting-ip` via Caddy).
- **OG images:** `next/og` `ImageResponse` instead of `@vercel/og`.
- **Crons:** `vercel.json` deleted. Nine schedules run as GitHub Actions on
  the Studio runner (`.github/workflows/cron-*.yml`, repo secrets `APP_URL`
  + `CRON_SECRET`). `indexnow-deploy.yml` triggers on successful
  "Deploy to Studio" runs instead of `vercel.deployment.success`.
- **Kept as-is:** Stripe, Resend, Browserless (cloud), Cloudflare R2
  (`cdn.useforgekit.dev`), x402/CDP, GSC, Upstash (optional).

## Cutover checklist (data import)

1. Revive the hosted Supabase project and confirm API + pooler reachability.
2. From the laptop (Supabase CLI linked to the project, or Dashboard →
   Database → Backups), dump:
   ```bash
   pg_dump --schema=public --data-only --no-owner --no-acl \
     -h <pooler-host> -U postgres.<project-ref> ai_playground > /tmp/forgekit-public-data.sql
   ```
   (Use the connection string from `supabase/.temp/pooler-url`.)
3. On the Studio, drop/recreate `ai_playground`, apply `db/migrations/`,
   then run `db/import-supabase-dump.sh` against the dump. It restores the
   public data and maps `auth.users` + `auth.identities` into `public.users`
   (see `db/import/merge-auth-identities.sql`). Verify row counts against
   the dump before continuing.
4. Push to `main` (or dispatch "Deploy to Studio"). Verify preview on
   `:8083` (Tailscale) and via hosts-file for `useforgekit.dev`.
5. Add the Cloudflare Tunnel ingress for `useforgekit.dev` + `www`
   (Dashboard → Networks → Tunnels → `studio-sites` → Public Hostname,
   service `http://localhost:8083` — the Caddy listener that serves both
   the preview and public host handles, same as the other three zones).
   Confirm `https://useforgekit.dev/api/health` returns `{"ok":true}`.
   Until this is added, the public domain still serves the paused Vercel
   deployment (503) and Studio-runner crons use the loopback preview port
   instead of `APP_URL`.
6. GitHub OAuth App: set the callback to
   `https://useforgekit.dev/api/auth/github/callback` and put
   `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` in `shared/.env`.
   Users re-login once (Supabase sessions are not migrated).
7. Disconnect + pause the Vercel project only after a successful Studio
   deploy and one real follow-up push. Do not unpause it as a rollback.
8. Confirm the 03:15 `pg_dump` includes `ai_playground` and restore-test
   one dump into a scratch database.

## Known remaining cloud dependencies

Stripe, Resend, Browserless, R2, Coinbase CDP, Google Search Console,
GitHub (OAuth + public profile lookups). Nothing in the request path uses
Vercel or Supabase.
