# Signup trust & credit abuse prevention

**Status:** Shipped  
**Playbook:** [Growth Loops §1C anti-fraud](../playbooks/growth-loops-playbook.md)

## Summary

Throwaway GitHub accounts are blocked from receiving free credits at signup. Trust signals are evaluated in the OAuth callback; blocked accounts get 0 credits and no referral attribution. Admins can review and unblock via `/dashboard/admin#fraud-log`.

**Billing model:** [Prepaid billing (PAYG)](./prepaid-billing-payg.md) — trusted signups receive `free_credits_remaining = 1,000` (`SIGNUP_CREDITS`) once at signup.

## What shipped

| Piece | Path |
|-------|------|
| Migration | `supabase/migrations/20250829000000_signup_trust.sql` |
| Trust rules | `src/lib/trust/signup-trust.ts` |
| GitHub profile fetch | `src/lib/trust/github-profile.ts` |
| Disposable domains | `src/lib/trust/disposable-domains.ts` |
| Auth callback gate | `src/app/auth/callback/route.ts` |
| Referral hardening | `src/lib/referral.ts` |
| API usage block | `src/lib/api/usage.ts` |
| IP rate limits | `src/lib/rate-limit/redis.ts`, `/r/[code]`, `/api/auth/set-ref` |
| Fraud admin API | `src/app/api/admin/fraud/route.ts` |
| Fraud dashboard | `src/components/dashboard/AdminFraudPanel.tsx` |

## Block rules

Evaluation is **provider-aware** in the auth callback (`detectSignupProvider`):

- **GitHub signups:** GitHub account &lt; 7 days; empty account (&lt;30 days, 0 repos, 0 followers); no verified email / noreply; then shared rules
- **Email signups:** `email_confirmed_at` verification required; then shared rules (no GitHub API fetch)

Shared rules (both paths):

- Disposable email domain
- ≥2 other signups from same IP in 24h
- Signup IP matches referrer IP
- Referrer ≥5 signup referrals in 7 days

## Credits flow

1. `handle_new_user` creates profile with **`free_credits_remaining = 0`**, `trust_status = pending`
2. OAuth callback evaluates trust → sets **`free_credits_remaining = 1,000`** if trusted (`grantBaseCredits`)
3. Referral bonus (**+500**) only if referee is trusted
4. Referrer activation (+1,000) escrow rejected if either party blocked

## Admin

- **Fraud log:** `/dashboard/admin#fraud-log` - summary stats, blocked account table, signal drill-down, unblock
- **User lookup:** trust status column + unblock from user search

## Env

```bash
# Optional - shared rate limits across Vercel instances (falls back to in-memory locally)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

## Apply migration

```bash
supabase db push
# or apply via Supabase Dashboard SQL editor
```

## Verification

1. Sign up with a brand-new GitHub account → 0 credits, `trust_status = blocked`, row in fraud log
2. Sign up with established GitHub account → `free_credits_remaining = 1,000`, `trust_status = trusted`
3. Admin unblock → 1,000 credits granted, API usage works
4. Blocked user API call → `ACCOUNT_BLOCKED`
