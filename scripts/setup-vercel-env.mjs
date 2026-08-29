#!/usr/bin/env node
/**
 * Push production env vars to Vercel from .env.local + secrets/gsc-service-account.json.
 * Usage: npx vercel login && node scripts/setup-vercel-env.mjs
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { execSync } from "child_process";
import { randomBytes } from "crypto";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_LOCAL = resolve(ROOT, ".env.local");
const GSC_JSON = resolve(ROOT, "secrets/gsc-service-account.json");

function parseEnvFile(path) {
  const vars = {};
  if (!existsSync(path)) return vars;
  for (const line of readFileSync(path, "utf8").split("\n")) {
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

function setVercelEnv(name, value, environment = "production") {
  if (!value) {
    console.log(`  skip ${name} (empty)`);
    return;
  }
  console.log(`  set ${name} → ${environment}`);
  execSync(`npx vercel env add ${name} ${environment} --force`, {
    input: value,
    stdio: ["pipe", "inherit", "inherit"],
    cwd: ROOT,
  });
}

const local = parseEnvFile(ENV_LOCAL);

if (!local.CRON_SECRET) {
  local.CRON_SECRET = randomBytes(32).toString("hex");
  console.log(`Generated CRON_SECRET: ${local.CRON_SECRET}`);
  console.log("Add to .env.local: CRON_SECRET=" + local.CRON_SECRET);
}

if (!local.INDEXNOW_KEY) {
  local.INDEXNOW_KEY = randomBytes(16).toString("hex");
  console.log(`Generated INDEXNOW_KEY: ${local.INDEXNOW_KEY}`);
  console.log("Add to .env.local: INDEXNOW_KEY=" + local.INDEXNOW_KEY);
}

if (!local.UNSUBSCRIBE_SECRET) {
  local.UNSUBSCRIBE_SECRET = randomBytes(32).toString("hex");
  console.log(`Generated UNSUBSCRIBE_SECRET: ${local.UNSUBSCRIBE_SECRET}`);
  console.log("Add to .env.local: UNSUBSCRIBE_SECRET=" + local.UNSUBSCRIBE_SECRET);
}

let gscJson = local.GOOGLE_SERVICE_ACCOUNT_JSON;
if (gscJson && !gscJson.startsWith("{") && existsSync(resolve(ROOT, gscJson))) {
  gscJson = readFileSync(resolve(ROOT, gscJson), "utf8");
}

const toSync = {
  NEXT_PUBLIC_APP_URL: local.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev",
  NEXT_PUBLIC_SUPABASE_URL: local.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY:
    local.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? local.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  SUPABASE_SERVICE_ROLE_KEY: local.SUPABASE_SERVICE_ROLE_KEY,
  RESEND_API_KEY: local.RESEND_API_KEY,
  RESEND_WEBHOOK_SECRET: local.RESEND_WEBHOOK_SECRET,
  UNSUBSCRIBE_SECRET: local.UNSUBSCRIBE_SECRET,
  EMAIL_FROM: local.EMAIL_FROM,
  CRON_SECRET: local.CRON_SECRET,
  FORGEKIT_DEMO_API_KEY: local.FORGEKIT_DEMO_API_KEY,
  INDEXNOW_KEY: local.INDEXNOW_KEY,
  GOOGLE_SERVICE_ACCOUNT_JSON: gscJson?.startsWith("{") ? gscJson : undefined,
  GSC_SITE_URL: local.GSC_SITE_URL ?? "sc-domain:useforgekit.dev",
  ADMIN_EMAILS: local.ADMIN_EMAILS ?? "fulchere@msu.edu,fulcherethan@gmail.com",
  UPSTASH_REDIS_REST_URL: local.UPSTASH_REDIS_REST_URL,
  UPSTASH_REDIS_REST_TOKEN: local.UPSTASH_REDIS_REST_TOKEN,
  R2_ACCOUNT_ID: local.R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID: local.R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY: local.R2_SECRET_ACCESS_KEY,
  R2_BUCKET: local.R2_BUCKET ?? "forgekit-binaries",
  R2_PUBLIC_BASE_URL: local.R2_PUBLIC_BASE_URL ?? "https://cdn.useforgekit.dev",
  X402_PAY_TO_ADDRESS: local.X402_PAY_TO_ADDRESS,
  X402_NETWORK: local.X402_NETWORK ?? "eip155:8453",
  // Omit X402_FACILITATOR_URL when CDP keys set - PayAI does not index CDP Bazaar
  X402_FACILITATOR_URL:
    local.CDP_API_KEY_ID && local.CDP_API_KEY_SECRET
      ? undefined
      : local.X402_FACILITATOR_URL,
  CDP_API_KEY_ID: local.CDP_API_KEY_ID,
  CDP_API_KEY_SECRET: local.CDP_API_KEY_SECRET,
  STRIPE_SECRET_KEY: local.STRIPE_SECRET_KEY,
  STRIPE_WEBHOOK_SECRET: local.STRIPE_WEBHOOK_SECRET,
  STRIPE_METER_ID: local.STRIPE_METER_ID,
  STRIPE_METER_EVENT_NAME: local.STRIPE_METER_EVENT_NAME ?? "forgekit_credits",
  STRIPE_PRICE_STARTER_MONTHLY: local.STRIPE_PRICE_STARTER_MONTHLY,
  STRIPE_PRICE_STARTER_ANNUAL: local.STRIPE_PRICE_STARTER_ANNUAL,
  STRIPE_PRICE_BUILD_MONTHLY: local.STRIPE_PRICE_BUILD_MONTHLY,
  STRIPE_PRICE_BUILD_ANNUAL: local.STRIPE_PRICE_BUILD_ANNUAL,
  STRIPE_PRICE_SCALE_MONTHLY: local.STRIPE_PRICE_SCALE_MONTHLY,
  STRIPE_PRICE_SCALE_ANNUAL: local.STRIPE_PRICE_SCALE_ANNUAL,
};

console.log("\nSyncing to Vercel Production…");
console.log("(Requires: npx vercel login && vercel link)\n");

try {
  execSync("npx vercel whoami", { stdio: "pipe", cwd: ROOT });
} catch {
  console.error("Not logged in. Run: npx vercel login");
  process.exit(1);
}

for (const [name, value] of Object.entries(toSync)) {
  setVercelEnv(name, value);
}

console.log("\nDone. Redeploy production: npx vercel --prod");
console.log("Verify GSC: curl -H 'Authorization: Bearer $CRON_SECRET' https://useforgekit.dev/api/cron/pseo-gsc");
