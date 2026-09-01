# Auth signup & login parity

**Completed:** 2026-09-01  
**Scope:** Email magic link (primary), GitHub OAuth (secondary), provider-aware trust gate, post-signup activation

## Summary

ForgeKit signup and login now follow industry parity: email magic link as the primary auth path, GitHub OAuth as secondary, shared `AuthShell` layout, provider-aware trust evaluation in the OAuth callback, and a first-run welcome panel on the dashboard with copy-to-clipboard cURL and API key.

## Architecture

```
/signup or /login
  → Email: POST /api/auth/magic-link → signInWithOtp (server)
  → GitHub: signInWithOAuth (client)
  → User clicks link / GitHub consent
  → Supabase /auth/v1/callback
  → /auth/callback?code=...&next=/dashboard
  → exchangeCodeForSession (PKCE)
  → detectSignupProvider → email OR github trust branch
  → grantBaseCredits + referral + default API key
  → /dashboard?welcome=1 (new users with key)
```

## Routes

| Route | Purpose |
|-------|---------|
| `/signup` | Email-primary signup + GitHub secondary |
| `/login` | Email-primary login + GitHub; honors `?next=` |
| `POST /api/auth/magic-link` | Server-side OTP send with rate limits |
| `/auth/callback` | PKCE exchange, trust gate, flash key cookie |
| `/api/keys/flash` | One-time read of `fk_new_key` cookie |

## What shipped

| Piece | Path |
|-------|------|
| Magic link API | `src/app/api/auth/magic-link/route.ts` |
| Client magic link helper | `src/lib/auth/email-magic-link.ts` |
| Auth shell + forms | `src/components/auth/*` |
| Provider-aware trust | `src/lib/trust/signup-trust.ts` |
| Callback provider branch | `src/app/auth/callback/route.ts` |
| Logged-in auth redirect | `src/proxy.ts`, `src/lib/auth/safe-internal-path.ts` |
| Welcome panel | `src/components/dashboard/WelcomePanel.tsx` |
| Shared cURL builder | `src/lib/api/build-curl.ts` |
| Auth error messages | `src/lib/auth/auth-errors.ts` |
| Trust unit tests | `src/lib/trust/signup-trust.test.ts` |

## Credits & trust numbers

| Constant | Value |
|----------|-------|
| `SIGNUP_CREDITS` | 1,000 (one-time at signup) |
| `REFERRAL_SIGNUP_CREDITS` | 500 |
| Base grant field | `profiles.free_credits_remaining` |

Free credits are granted **once** at signup after trust passes. There is no monthly reset cron.

**Email path:** `parseEmailMetadata` uses `email_confirmed_at` / `confirmed_at` for verification.
**GitHub path:** `resolveGitHubTrustMetadata` + `evaluateSignupTrust` (unchanged GitHub rules).  
**Shared rules:** disposable email, IP velocity, referrer IP match, referrer velocity.

See [Signup trust & abuse prevention](./signup-trust-abuse-prevention.md).

## Post-signup activation

1. Callback creates default API key and sets `fk_new_key` flash cookie (5 min)
2. Redirect appends `?welcome=1` for new trusted users
3. Dashboard shows `WelcomePanel` with prefilled QR cURL, copy buttons, dismiss via `localStorage`
4. Panel auto-dismisses after first API usage (`recentUsage.length > 0`)

## Referral

Unchanged: `fk_ref` cookie (30d), `/api/auth/set-ref` from `/signup?ref=`, bonus only when referee passes trust gate.

## Env vars

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser/server anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Callback side effects |
| `NEXT_PUBLIC_APP_URL` | Redirect origin for magic links |
| `UPSTASH_REDIS_REST_URL` | Magic-link + IP rate limits |
| `UPSTASH_REDIS_REST_TOKEN` | Magic-link + IP rate limits |

## Impeccable surface briefs

- `.impeccable/surfaces/route-signup.md` — Persuade mode
- `.impeccable/surfaces/route-login.md` — Operate mode

## Verification commands

```bash
npm run typecheck
npm run build
npm run auth:test
npx tsx --test src/lib/trust/signup-trust.test.ts
node .cursor/skills/impeccable/scripts/detect.mjs --json --scope layout \
  src/components/auth/ src/app/signup/ src/app/login/
```

## Manual E2E

1. `/signup` → email magic link → `/dashboard?welcome=1` with welcome panel
2. Copy cURL from welcome panel → run → credits decrement
3. `/login` while logged in → redirects to `/dashboard`
4. `/login?next=/docs` while logged in → redirects to `/docs`
5. Expired magic link → `/login?error=expired`
6. GitHub signup still grants credits when trust passes

## Known limitations

- **PKCE same-browser:** Magic links must be opened on the device that requested them; cross-device shows `invalid_link`
- **Preview redirect URLs:** Each Vercel preview host must be added to Supabase redirect URLs
- **Blocked users + x402:** Trust-blocked accounts cannot use free credits; x402 pay-per-call still works without an account
- **No password / OTP code UI:** Link-only v1; no cross-device `verifyOtp` flow yet

## Supabase ops (manual)

Run `node scripts/setup-github-oauth.mjs` for Email provider + Resend SMTP checklist.
