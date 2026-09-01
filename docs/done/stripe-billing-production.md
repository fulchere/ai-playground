# Stripe Billing (Production)

> **Superseded by [prepaid-billing-payg.md](./prepaid-billing-payg.md)** — subscription tiers and Stripe Meters are retired. This doc is kept for historical reference.

**Completed:** 2026-08-27  
**Production URL:** `https://useforgekit.dev`  
**Webhook:** `https://useforgekit.dev/api/stripe/webhook`

## Architecture

```
Pricing / Dashboard
  → POST /api/stripe/checkout | /api/stripe/portal
  → Stripe Hosted Checkout / Customer Portal

Stripe webhooks → /api/stripe/webhook → profiles (tier, credits, periods)
```

## 1. Stripe catalog + meter

Run once with your Stripe secret key (test or live):

```bash
STRIPE_SECRET_KEY=sk_live_... npm run stripe:setup-catalog
STRIPE_SECRET_KEY=sk_live_... npm run stripe:setup-billing
```

Or with values in `.env.local`:

```bash
npm run stripe:setup-catalog
npm run stripe:setup-billing
```

`stripe:setup-billing` creates the production webhook + Customer Portal via API and writes `STRIPE_WEBHOOK_SECRET` to `.env.local`.

Copy printed values into Vercel Production env vars (section 3). If products already exist in Stripe, map existing Price IDs and Meter ID manually instead of re-running the script.

Verify locally after adding to `.env.local`:

```bash
npx tsx scripts/verify-stripe-env.ts
```

## 2. Stripe Dashboard (one-time)

### Customer portal

**Settings → Billing → Customer portal**

- Activate the portal
- Enable: update payment method, view invoices, cancel subscription
- Optionally enable plan switching (Starter / Build / Scale)
- Return URL: `https://useforgekit.dev/dashboard`

### Production webhook

**Developers → Webhooks → Add endpoint**

| Setting | Value |
|---------|-------|
| URL | `https://useforgekit.dev/api/stripe/webhook` |
| Events | `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid` |

Copy the signing secret → `STRIPE_WEBHOOK_SECRET` in Vercel.

## 3. Vercel environment variables (Production)

| Variable | Source |
|----------|--------|
| `STRIPE_SECRET_KEY` | Stripe → API keys |
| `STRIPE_WEBHOOK_SECRET` | Webhook signing secret |
| `STRIPE_METER_ID` | Catalog script or Dashboard |
| `STRIPE_METER_EVENT_NAME` | `forgekit_credits` |
| `STRIPE_PRICE_STARTER_MONTHLY` | Catalog script |
| `STRIPE_PRICE_STARTER_ANNUAL` | Catalog script |
| `STRIPE_PRICE_BUILD_MONTHLY` | Catalog script |
| `STRIPE_PRICE_BUILD_ANNUAL` | Catalog script |
| `STRIPE_PRICE_SCALE_MONTHLY` | Catalog script |
| `STRIPE_PRICE_SCALE_ANNUAL` | Catalog script |
| `NEXT_PUBLIC_APP_URL` | `https://useforgekit.dev` (already set) |

Redeploy after adding vars:

```bash
# After adding STRIPE_* to .env.local:
node scripts/setup-vercel-env.mjs
npx vercel --prod
```

## 4. Dashboard UX (shipped in repo)

- **Manage billing** shown only when `profiles.stripe_customer_id` is set (user completed Checkout)
- Paid tier without Stripe customer: helper text + link to `/#pricing`
- Developer (free) tier: no Manage billing button
- Portal errors surface via Sonner toasts (503 / 404 / generic)

## 5. Verification

```bash
# Env completeness (local or after vercel env pull)
npm run stripe:verify-env

# Build
npm run build
```

**Manual E2E (production, logged in):**

1. Pricing → Subscribe (paid tier) → Stripe Checkout → return to `/dashboard?checkout=success`
2. Confirm `profiles` has `stripe_customer_id`, `stripe_subscription_id`, correct `subscription_tier`
3. Dashboard → **Manage billing** → Stripe Customer Portal → return to dashboard
4. Stripe Dashboard → Webhooks → send test event → endpoint returns 200

**If tier shows paid but portal returns 404:** tier was set in DB without Checkout. Subscribe via pricing page or set `stripe_customer_id` in Supabase to match an existing Stripe customer.

## Code references

| Path | Role |
|------|------|
| `src/app/api/stripe/checkout/route.ts` | Hosted Checkout |
| `src/app/api/stripe/portal/route.ts` | Customer Portal session |
| `src/app/api/stripe/webhook/route.ts` | Subscription sync |
| `src/app/api/dashboard/usage/route.ts` | `hasBillingAccount`, `stripeConfigured` |
| `src/app/dashboard/page.tsx` | Manage billing UI + error toasts |
| `scripts/setup-stripe-catalog.ts` | One-time catalog bootstrap |
