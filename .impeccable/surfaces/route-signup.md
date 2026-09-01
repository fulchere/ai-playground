# Surface: /signup

**Mode:** Persuade  
**Route:** `src/app/signup/page.tsx` → `SignupForm`  
**Updated:** 2026-09-01

## Primary action

Email magic link (Continue with email) → `/auth/callback` → `/dashboard?welcome=1` with flash API key.

## Secondary action

GitHub OAuth via `GitHubAuthButton` → same callback path.

## Trust signals

- 1,000 free credits per month (`FREE_TIER_CREDITS`)
- No credit card required
- Honest copy only — no fake testimonials or compliance badges
- `AuthTrustSignals` adjacent to primary CTA

## Layout

- `AuthShell` centered card (`max-w-md`, border panel)
- Email form first, divider "or", GitHub second
- `AuthLegalFooter` with Terms + Privacy links

## Constraints

- PRODUCT.md voice: developer-tool, precise
- Referral `?ref=` sets `fk_ref` cookie via `/api/auth/set-ref`
- Trust gate may block free credits for throwaway accounts (see signup-trust)
