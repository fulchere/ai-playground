#!/usr/bin/env npx tsx
/**
 * Stripe catalog setup for ForgeKit prepaid credit packs + Evidence add-ons.
 *
 * Usage: STRIPE_SECRET_KEY=sk_test_... npx tsx scripts/setup-stripe-catalog.ts
 *        STRIPE_SECRET_KEY=sk_... npx tsx scripts/setup-stripe-catalog.ts --evidence-only
 */

import Stripe from "stripe";

const PACKS = [
  { id: "small", name: "ForgeKit Credits — 2,500", monthly: 500, credits: 2500 },
  { id: "medium", name: "ForgeKit Credits — 6,000", monthly: 1000, credits: 6000 },
  { id: "large", name: "ForgeKit Credits — 20,000", monthly: 2500, credits: 20000 },
] as const;

const EVIDENCE_PLANS = [
  {
    id: "starter",
    name: "ForgeKit Evidence Starter",
    unitAmount: 1900,
    packsPerMonth: 40,
    defaultRetentionDays: 90,
  },
  {
    id: "pro",
    name: "ForgeKit Evidence Pro",
    unitAmount: 4900,
    packsPerMonth: 150,
    defaultRetentionDays: 365,
  },
  {
    id: "business",
    name: "ForgeKit Evidence Business",
    unitAmount: 14900,
    packsPerMonth: 600,
    defaultRetentionDays: 365,
  },
] as const;

async function main() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    console.error("Set STRIPE_SECRET_KEY");
    process.exit(1);
  }

  const evidenceOnly = process.argv.includes("--evidence-only");
  const stripe = new Stripe(key, { apiVersion: "2025-08-27.basil" });

  if (!evidenceOnly) {
    console.log("\n--- Creating credit pack products and prices ---");
    for (const pack of PACKS) {
      const product = await stripe.products.create({
        name: pack.name,
        metadata: { pack_id: pack.id, credits: String(pack.credits) },
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: pack.monthly,
        currency: "usd",
        metadata: { pack_id: pack.id, credits: String(pack.credits) },
      });

      const envPrefix = pack.id.toUpperCase();
      console.log(`STRIPE_PRICE_PACK_${envPrefix}=${price.id}`);
    }
  }

  console.log("\n--- Creating Evidence subscription products and prices ---");
  for (const plan of EVIDENCE_PLANS) {
    const product = await stripe.products.create({
      name: plan.name,
      metadata: {
        evidence_plan: plan.id,
        packs_per_month: String(plan.packsPerMonth),
        default_retention_days: String(plan.defaultRetentionDays),
      },
    });

    const price = await stripe.prices.create({
      product: product.id,
      unit_amount: plan.unitAmount,
      currency: "usd",
      recurring: { interval: "month" },
      metadata: {
        evidence_plan: plan.id,
        packs_per_month: String(plan.packsPerMonth),
        default_retention_days: String(plan.defaultRetentionDays),
      },
    });

    console.log(`STRIPE_PRICE_EVIDENCE_${plan.id.toUpperCase()}=${price.id}`);
  }

  console.log("\nDone. Add the env vars above to .env.local and the Studio shared/.env, then redeploy.");
  console.log(
    "In Stripe Customer Portal, allow customers to cancel/switch these Evidence products.",
  );
}

main().catch(console.error);
