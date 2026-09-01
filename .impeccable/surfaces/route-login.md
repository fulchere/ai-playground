# Surface: /login

**Mode:** Operate  
**Route:** `src/app/login/page.tsx` → `LoginForm`  
**Updated:** 2026-09-01

## Primary action

Email magic link sign-in → honors safe `?next=` internal path (default `/dashboard`).

## Secondary action

GitHub OAuth with same `nextPath` passthrough.

## Differences from signup

- No `AuthTrustSignals` block
- No `AuthLegalFooter` (returning users)
- Subtitle focuses on dashboard access, not credits pitch

## Security

- `safeInternalPath` rejects open redirects (`//evil.com`, external URLs)
- Logged-in users redirected by `proxy.ts` to `next` or `/dashboard`

## Error states

Query `?error=` maps via `AUTH_ERROR_MESSAGES`: `config`, `auth`, `rate_limit`, `expired`, `invalid_link`

## Related routes

- `src/app/auth/callback/route.ts` — PKCE exchange, trust gate, `?welcome=1`
- `src/app/auth/signout/route.ts` — session clear
