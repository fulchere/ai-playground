# GitHub OAuth Authentication

**Completed:** 2026-08-26  
**Flow:** Supabase Auth → GitHub OAuth → PKCE callback

## Architecture

```
/login or /signup
  → signInWithOAuth(github)
  → GitHub consent
  → Supabase /auth/v1/callback
  → /auth/callback?code=...
  → exchangeCodeForSession
  → profile trigger + referral + welcome email
  → /dashboard
```

## GitHub OAuth App

Create at [GitHub Developer Settings](https://github.com/settings/developers):

| Field | Value |
|-------|-------|
| Homepage URL | `https://useforgekit.dev` |
| Authorization callback URL | `https://xjzljygymdngcjtpmddt.supabase.co/auth/v1/callback` |

**Do not** point GitHub callback to `useforgekit.dev` - Supabase handles the OAuth exchange.

## Supabase configuration

Project: `xjzljygymdngcjtpmddt`

**Providers → GitHub:** Enable, paste Client ID + Secret (secret stays in Supabase only).

**URL Configuration:**

| Setting | Value |
|---------|-------|
| Site URL | `https://useforgekit.dev` |
| Redirect URLs | `https://useforgekit.dev/auth/callback` |
| | `https://useforgekit.dev/auth/callback?next=/dashboard` |
| | `http://localhost:3000/auth/callback` |
| | `http://localhost:3000/auth/callback?next=/dashboard` |

## Env vars

| Variable | Scope | Purpose |
|----------|-------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Production + Preview | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production + Preview | Browser/server anon key (`PUBLISHABLE_KEY` alias works) |
| `SUPABASE_SERVICE_ROLE_KEY` | Production only | Callback side effects (referral, email) |
| `NEXT_PUBLIC_APP_URL` | Production | `https://useforgekit.dev` |

**Redeploy required** after adding `NEXT_PUBLIC_*` vars (inlined at build time).

## Code shipped

| Item | Path |
|------|------|
| Shared OAuth helper | `src/lib/auth/github-oauth.ts` |
| Session API guard | `src/lib/auth/session-api.ts` |
| Auth status endpoint | `GET /api/auth/status` |
| Login/signup error UX | `?error=config\|auth`, `?next=` |
| Dashboard route guard | `src/proxy.ts` |
| Referral from `/signup?ref=` | `src/app/signup/page.tsx` sets `fk_ref` cookie |
| Dashboard 401 redirect | `src/app/dashboard/page.tsx` |

## DB triggers (verified)

- `on_auth_user_created` on `auth.users` → creates `profiles` row
- `profiles_referral_code` on `profiles` → assigns `FK-XXXXXXXX`

## Verification

```bash
node scripts/setup-github-oauth.mjs   # print setup checklist
npm run auth:test                     # env + Supabase GitHub provider check
npm run pseo:setup-vercel-env && npx vercel --prod
```

Manual E2E:

1. `https://useforgekit.dev/login` → GitHub → `/dashboard`
2. Create API key
3. `/r/{referral_code}` → signup → `referred_by` set
4. Sign out → `/dashboard` redirects to `/login`

## Known limitations

- Admin dashboards (`/dashboard/admin`, `/dashboard/pseo`, `/dashboard/growth`) require `profiles.is_admin = true`
- Grant via `ADMIN_EMAILS` env (auto on login), admin UI at `/dashboard/admin`, or `ADMIN_USER_IDS` UUID allowlist. Default allowlist: `fulchere@msu.edu`, `fulcherethan@gmail.com`.
- Signup trust gate blocks throwaway GitHub accounts from free credits - see [signup-trust-abuse-prevention.md](./signup-trust-abuse-prevention.md)
- Preview deploys need Supabase redirect URLs for preview domains
- GitHub private email → profile `email` may be null
