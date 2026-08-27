#!/usr/bin/env npx tsx
/**
 * Configure Stripe webhook + Customer Portal via API.
 *
 * Usage:
 *   npx tsx scripts/setup-stripe-billing.ts
 *   npx tsx scripts/setup-stripe-billing.ts --write-env
 *
 * Reads STRIPE_SECRET_KEY, price IDs, and NEXT_PUBLIC_APP_URL from .env.local
 * (or process env). Prints STRIPE_WEBHOOK_SECRET; use --write-env to patch .env.local.
 */

import { existsSync, readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import Stripe from "stripe";

const WEBHOOK_EVENTS = [
  "checkout.session.completed",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
] as const;

const ENV_LOCAL = resolve(process.cwd(), ".env.local");

function loadEnvLocal(): Record<string, string> {
  const vars: Record<string, string> = {};
  if (!existsSync(ENV_LOCAL)) return vars;
  for (const line of readFileSync(ENV_LOCAL, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    vars[key] = val;
  }
  return vars;
}

function env(key: string, local: Record<string, string>): string | undefined {
  return process.env[key]?.trim() || local[key]?.trim() || undefined;
}

function upsertEnvLocal(key: string, value: string) {
  if (!existsSync(ENV_LOCAL)) {
    writeFileSync(ENV_LOCAL, `${key}=${value}\n`);
    return;
  }
  const lines = readFileSync(ENV_LOCAL, "utf8").split("\n");
  let found = false;
  const next = lines.map((line) => {
    if (line.startsWith(`${key}=`)) {
      found = true;
      return `${key}=${value}`;
    }
    return line;
  });
  if (!found) next.push(`${key}=${value}`);
  writeFileSync(ENV_LOCAL, next.join("\n").replace(/\n?$/, "\n"));
}

async function productPrices(
  stripe: Stripe,
  monthlyPriceId: string,
  annualPriceId: string,
): Promise<{ product: string; prices: string[] }> {
  const monthly = await stripe.prices.retrieve(monthlyPriceId);
  const productId =
    typeof monthly.product === "string" ? monthly.product : monthly.product.id;
  return { product: productId, prices: [monthlyPriceId, annualPriceId] };
}

async function ensureWebhook(
  stripe: Stripe,
  webhookUrl: string,
): Promise<string> {
  const existing = await stripe.webhookEndpoints.list({ limit: 100 });
  const match = existing.data.find((ep) => ep.url === webhookUrl);

  if (match) {
    await stripe.webhookEndpoints.update(match.id, {
      enabled_events: [...WEBHOOK_EVENTS],
      disabled: false,
    });
    await stripe.webhookEndpoints.del(match.id);
    console.log(`Replaced existing webhook endpoint ${match.id}`);
  }

  const endpoint = await stripe.webhookEndpoints.create({
    url: webhookUrl,
    enabled_events: [...WEBHOOK_EVENTS],
    description: "ForgeKit production billing",
  });

  if (!endpoint.secret) {
    throw new Error("Webhook created but no signing secret returned");
  }

  return endpoint.secret;
}

async function ensurePortalConfiguration(
  stripe: Stripe,
  appUrl: string,
  priceIds: {
    starter: { monthly: string; annual: string };
    build: { monthly: string; annual: string };
    scale: { monthly: string; annual: string };
  },
): Promise<string> {
  const products = await Promise.all([
    productPrices(stripe, priceIds.starter.monthly, priceIds.starter.annual),
    productPrices(stripe, priceIds.build.monthly, priceIds.build.annual),
    productPrices(stripe, priceIds.scale.monthly, priceIds.scale.annual),
  ]);

  const features: Stripe.BillingPortal.ConfigurationCreateParams.Features = {
    customer_update: { enabled: true, allowed_updates: ["email"] },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: {
      enabled: true,
      mode: "at_period_end",
    },
    subscription_update: {
      enabled: true,
      default_allowed_updates: ["price"],
      products,
    },
  };

  const configs = await stripe.billingPortal.configurations.list({ limit: 10 });
  const forgekit = configs.data.find((c) => c.metadata?.forgekit === "true");
  const defaultConfig = configs.data.find((c) => c.is_default);

  if (forgekit) {
    const updated = await stripe.billingPortal.configurations.update(
      forgekit.id,
      {
        default_return_url: `${appUrl}/dashboard`,
        features,
        metadata: { forgekit: "true" },
      },
    );
    console.log(`Updated portal configuration ${updated.id}`);
    return updated.id;
  }

  const created = await stripe.billingPortal.configurations.create({
    name: "ForgeKit",
    default_return_url: `${appUrl}/dashboard`,
    features,
    metadata: { forgekit: "true" },
  });

  if (!defaultConfig && !created.is_default) {
    console.log(
      "Note: Set this configuration as default in Stripe if portal sessions fail.",
    );
  }

  console.log(`Created portal configuration ${created.id}`);
  return created.id;
}

async function main() {
  const writeEnv = process.argv.includes("--write-env");
  const local = loadEnvLocal();

  const secretKey = env("STRIPE_SECRET_KEY", local);
  if (!secretKey) {
    console.error("Set STRIPE_SECRET_KEY in .env.local");
    process.exit(1);
  }

  const appUrl = env("NEXT_PUBLIC_APP_URL", local) ?? "https://useforgekit.dev";
  const webhookUrl = `${appUrl.replace(/\/$/, "")}/api/stripe/webhook`;

  const priceIds = {
    starter: {
      monthly: env("STRIPE_PRICE_STARTER_MONTHLY", local),
      annual: env("STRIPE_PRICE_STARTER_ANNUAL", local),
    },
    build: {
      monthly: env("STRIPE_PRICE_BUILD_MONTHLY", local),
      annual: env("STRIPE_PRICE_BUILD_ANNUAL", local),
    },
    scale: {
      monthly: env("STRIPE_PRICE_SCALE_MONTHLY", local),
      annual: env("STRIPE_PRICE_SCALE_ANNUAL", local),
    },
  };

  for (const [tier, ids] of Object.entries(priceIds)) {
    if (!ids.monthly || !ids.annual) {
      console.error(`Missing price IDs for ${tier}. Run npm run stripe:setup-catalog first.`);
      process.exit(1);
    }
  }

  const stripe = new Stripe(secretKey, { apiVersion: "2025-08-27.basil" });

  console.log("\n--- Customer Portal ---");
  await ensurePortalConfiguration(stripe, appUrl, {
    starter: { monthly: priceIds.starter.monthly!, annual: priceIds.starter.annual! },
    build: { monthly: priceIds.build.monthly!, annual: priceIds.build.annual! },
    scale: { monthly: priceIds.scale.monthly!, annual: priceIds.scale.annual! },
  });

  console.log("\n--- Webhook endpoint ---");
  console.log(`URL: ${webhookUrl}`);
  const webhookSecret = await ensureWebhook(stripe, webhookUrl);
  console.log(`STRIPE_WEBHOOK_SECRET=${webhookSecret}`);

  if (writeEnv) {
    upsertEnvLocal("STRIPE_WEBHOOK_SECRET", webhookSecret);
    console.log("\nWrote STRIPE_WEBHOOK_SECRET to .env.local");
  } else {
    console.log("\nAdd to .env.local, or re-run with --write-env");
  }

  console.log("\nDone. Next: npm run stripe:verify-env && node scripts/setup-vercel-env.mjs");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
