# Done — Attested Evidence Packs monetize (Days 61–90 engineering)

**Shipped:** 2026-09-04  
**Plan:** [monetization-attested-evidence-packs.md](../todo/monetization-attested-evidence-packs.md) Days 61–90

## What shipped

- Stripe Evidence Starter / Pro / Business catalog (`scripts/setup-stripe-catalog.ts --evidence-only`)
- Env: `STRIPE_PRICE_EVIDENCE_STARTER|PRO|BUSINESS` (verify via `stripe:verify-env`)
- Migration `evidence_subscriptions` + entitlements helper; pack create consumes monthly allowance then 10 credits
- `POST /api/stripe/checkout-evidence` + webhook sync for subscription create/update/delete/invoice.paid
- Account dashboard: `EvidencePlanPanel` + existing packs list
- Admin: `/dashboard/admin/evidence` KPIs, Users → Evidence detail, growth catalog already includes `evidencePack`
- SEO landing `/evidence` + `npm run evidence:lint-copy`
- Ops: [evidence-tsa.md](../ops/evidence-tsa.md), [evidence-counsel-checklist.md](../ops/evidence-counsel-checklist.md), [evidence-wacz-decision.md](../ops/evidence-wacz-decision.md) (**defer WACZ**), [evidence-design-partners.md](../ops/evidence-design-partners.md)

## Verification

- `npm run evidence:test`
- `npm run evidence:lint-copy`
- Migration applied to project `ai-playground`
- Live Browserless smoke already green (packaging phase)

## Still open (GTM)

- Recruit ≥3 design partners; revenue acceptance (≥3 paid Evidence accounts or ≥$200)
- Counsel sign-off on `/evidence` (checklist deferred with date)
- Create Stripe prices in live account and set Vercel env when ready to sell

## Explicit non-goals (unchanged)

- Homepage ToolsGrid marketing; Agency Monitor auto-pack; WACZ GA; QTSP
