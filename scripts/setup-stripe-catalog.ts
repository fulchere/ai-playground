#!/usr/bin/env npx tsx
/**
 * Stripe catalog setup script for ForgeKit hybrid billing.
 *
 * Creates products, recurring prices (monthly + annual), and a billing meter.
 * Run once, then copy output price IDs into .env.local.
 *
 * Usage: STRIPE_SECRET_KEY=sk_test_... npx tsx scripts/setup-stripe-catalog.ts
 */

import Stripe from "stripe";

const ANNUAL_DISCOUNT = 0.17;

const TIERS = [
  { id: "starter", name: "ForgeKit Starter", monthly: 1900, credits: 2000 },
  { id: "build", name: "ForgeKit Build", monthly: 4900, credits: 12000 },
  { id: "scale", name: "ForgeKit Scale", monthly: 9900, credits: 60000 },
] as const;

async function main() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    console.error("Set STRIPE_SECRET_KEY");
    process.exit(1);
  }

  const stripe = new Stripe(key, { apiVersion: "2025-08-27.basil" });

  console.log("\n--- Creating billing meter ---");
  const meter = await stripe.billing.meters.create({
    display_name: "ForgeKit API Credits",
    event_name: "forgekit_credits",
    default_aggregation: { formula: "sum" },
    customer_mapping: {
      type: "by_id",
      event_payload_key: "stripe_customer_id",
    },
    value_settings: {
      event_payload_key: "value",
    },
  });
  console.log(`STRIPE_METER_ID=${meter.id}`);
  console.log(`STRIPE_METER_EVENT_NAME=forgekit_credits`);

  console.log("\n--- Creating products and prices ---");
  for (const tier of TIERS) {
    const product = await stripe.products.create({
      name: tier.name,
      metadata: { tier_id: tier.id, included_credits: String(tier.credits) },
    });

    const monthlyPrice = await stripe.prices.create({
      product: product.id,
      unit_amount: tier.monthly,
      currency: "usd",
      recurring: { interval: "month" },
      metadata: { tier_id: tier.id, interval: "monthly" },
    });

    const annualAmount = Math.round(tier.monthly * 12 * (1 - ANNUAL_DISCOUNT));
    const annualPrice = await stripe.prices.create({
      product: product.id,
      unit_amount: annualAmount,
      currency: "usd",
      recurring: { interval: "year" },
      metadata: { tier_id: tier.id, interval: "annual" },
    });

    const envPrefix = tier.id.toUpperCase();
    console.log(`STRIPE_PRICE_${envPrefix}_MONTHLY=${monthlyPrice.id}`);
    console.log(`STRIPE_PRICE_${envPrefix}_ANNUAL=${annualPrice.id}`);

    // Overage metered price (optional - attach to subscription in Dashboard)
    const overageRate =
      tier.id === "starter" ? 0.012 : tier.id === "build" ? 0.006 : 0.003;
    console.log(`# ${tier.name} overage: $${overageRate}/credit (configure in Stripe Dashboard)`);
  }

  console.log("\nDone. Add the env vars above to .env.local");
}

main().catch(console.error);
