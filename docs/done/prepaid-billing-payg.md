# Prepaid billing (PAYG)

**Completed:** 2026-09-01  
**Updated:** 2026-09-01 — one-time signup credits (no monthly reset)  
**Supersedes:** [stripe-billing-production.md](./stripe-billing-production.md) (subscription model)

## Model

| | Free | Paid |
|---|------|------|
| Credits | 1,000 one-time at signup (`SIGNUP_CREDITS`) | Prepaid balance from packs |
| Packs | — | $5→2,500 · $10→6,000 · $25→20,000 |
| Auto-refill | — | When balance &lt; 500, charge $10 (medium pack) |
| Watermark | Yes | No |
| Rate limit | 20 req/min | 80 req/min |
| MCP | Yes | Yes |

x402 prices: `CREDIT_WEIGHT × $0.002` per operation.

## Architecture

```
Signup + trust pass → grantBaseCredits() → free_credits_remaining = 1,000 (once)

API middleware → recordUsage() → deduct_credits RPC
  → optional maybeTriggerAutoRefill() (async)

Dashboard → POST /api/stripe/checkout { packId } → Stripe Checkout (payment mode)
Webhook → grant_credits RPC → credit_purchases ledger

Crons:
  auto-refill (daily) — retry off-session refills for idle paid accounts
```

## Database

Migration: `supabase/migrations/20260901000001_prepaid_billing.sql`

- Columns: `credit_balance`, `free_credits_remaining`, `account_type`, `auto_refill_*`, `billing_model`
- Tables: `credit_transactions`, `credit_purchases`
- RPCs: `grant_credits()`, `deduct_credits()`

Velocity RPC update: `20260901000002_growth_velocity_payg.sql` (`account_type = 'free'`).

## Stripe setup

```bash
npm run stripe:setup-catalog   # one-time pack products
npm run stripe:setup-billing   # webhook + portal (payment methods only)
```

Env vars: `STRIPE_PRICE_PACK_SMALL`, `STRIPE_PRICE_PACK_MEDIUM`, `STRIPE_PRICE_PACK_LARGE`.

## Verification

```bash
npm run typecheck
npm run build
npm run cron:test -- auto-refill
```

Manual: test-mode pack purchase → webhook grants credits → dashboard balance updates.

## Legacy subscribers

`customer.subscription.deleted` webhook converts remaining period credits to `credit_balance` and clears subscription fields. Ops runbook: contact legacy subscribers to buy packs or rely on converted balance.
