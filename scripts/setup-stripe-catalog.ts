#!/usr/bin/env npx tsx
/**
 * Stripe catalog setup for ForgeKit prepaid credit packs.
 *
 * Usage: STRIPE_SECRET_KEY=sk_test_... npx tsx scripts/setup-stripe-catalog.ts
 */

import Stripe from "stripe";

const PACKS = [
  { id: "small", name: "ForgeKit Credits — 2,500", monthly: 500, credits: 2500 },
  { id: "medium", name: "ForgeKit Credits — 6,000", monthly: 1000, credits: 6000 },
  { id: "large", name: "ForgeKit Credits — 20,000", monthly: 2500, credits: 20000 },
] as const;

async function main() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) {
    console.error("Set STRIPE_SECRET_KEY");
    process.exit(1);
  }

  const stripe = new Stripe(key, { apiVersion: "2025-08-27.basil" });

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

  console.log("\nDone. Add the env vars above to .env.local and Vercel.");
}

main().catch(console.error);
