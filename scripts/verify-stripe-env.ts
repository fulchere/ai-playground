#!/usr/bin/env npx tsx
/**
 * Verify Stripe env vars required for billing (local or CI).
 * Usage: npx tsx scripts/verify-stripe-env.ts
 */

import { existsSync, readFileSync } from "fs";
import { resolve } from "path";

const ENV_LOCAL = resolve(process.cwd(), ".env.local");

function loadEnvLocal() {
  if (!existsSync(ENV_LOCAL)) return;
  for (const line of readFileSync(ENV_LOCAL, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (process.env[key]) continue;
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

loadEnvLocal();

const REQUIRED = [
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "STRIPE_METER_ID",
  "STRIPE_METER_EVENT_NAME",
  "STRIPE_PRICE_STARTER_MONTHLY",
  "STRIPE_PRICE_STARTER_ANNUAL",
  "STRIPE_PRICE_BUILD_MONTHLY",
  "STRIPE_PRICE_BUILD_ANNUAL",
  "STRIPE_PRICE_SCALE_MONTHLY",
  "STRIPE_PRICE_SCALE_ANNUAL",
] as const;

function main() {
  const missing = REQUIRED.filter((key) => !process.env[key]?.trim());
  const set = REQUIRED.filter((key) => process.env[key]?.trim());

  console.log(`Stripe env: ${set.length}/${REQUIRED.length} set\n`);

  for (const key of set) {
    const val = process.env[key]!.trim();
    const preview =
      key === "STRIPE_SECRET_KEY" || key === "STRIPE_WEBHOOK_SECRET"
        ? `${val.slice(0, 7)}…`
        : val;
    console.log(`  ✓ ${key}=${preview}`);
  }

  if (missing.length > 0) {
    console.log("\nMissing:");
    for (const key of missing) {
      console.log(`  ✗ ${key}`);
    }
    console.log(
      "\nRun: STRIPE_SECRET_KEY=sk_... npx tsx scripts/setup-stripe-catalog.ts",
    );
    console.log("See docs/done/stripe-billing-production.md");
    process.exit(1);
  }

  console.log("\nAll Stripe env vars present.");
}

main();
