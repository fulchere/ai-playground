#!/usr/bin/env npx tsx
/**
 * Settle all ForgeKit x402 routes through CDP so they index on CDP Bazaar.
 *
 * Usage:
 *   npm run discovery:settle-bazaar
 *   FORGEKIT_URL=https://useforgekit.dev npm run discovery:settle-bazaar
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { CdpX402Client } from "@coinbase/cdp-sdk/x402";
import { wrapFetchWithPayment } from "@x402/fetch";

const ROOT = resolve(import.meta.dirname, "../..");
const ENV_LOCAL = resolve(ROOT, ".env.local");

function loadEnvLocal() {
  if (!existsSync(ENV_LOCAL)) return;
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
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvLocal();

const base = process.env.FORGEKIT_URL?.trim() || "https://useforgekit.dev";

function requireEnv(name: string): string {
  const v = process.env[name]?.trim();
  if (!v) {
    throw new Error(
      `Missing ${name}. Add CDP credentials to .env.local - see docs/ops/x402-discovery-checklist.md`,
    );
  }
  return v;
}

async function settle(
  label: string,
  fetchWithPayment: typeof fetch,
  input: RequestInfo | URL,
  init?: RequestInit,
) {
  const res = await fetchWithPayment(input, init);
  const paymentResponse = res.headers.get("payment-response");
  console.log(
    `${label}: HTTP ${res.status}` +
      (paymentResponse ? ` (PAYMENT-RESPONSE present)` : ""),
  );
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`${label} failed: ${res.status} ${body.slice(0, 300)}`);
  }
  return res;
}

async function main() {
  requireEnv("CDP_API_KEY_ID");
  requireEnv("CDP_API_KEY_SECRET");
  requireEnv("CDP_WALLET_SECRET");

  console.log(`=== CDP Bazaar settlements (${base}) ===\n`);

  const client = new CdpX402Client();
  const { evmAddress } = await client.getAddresses();
  console.log(`CDP payer wallet (fund with USDC on Base): ${evmAddress}\n`);

  const pay = wrapFetchWithPayment(fetch, client);

  await settle(
    "GET /api/v1/qr",
    pay,
    `${base}/api/v1/qr?data=${encodeURIComponent("https://example.com")}`,
  );

  await settle("POST /api/v1/qr/decode", pay, `${base}/api/v1/qr/decode`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl: "https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg" }),
  });

  await settle("POST /api/v1/og", pay, `${base}/api/v1/og`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "ForgeKit Bazaar", description: "CDP test" }),
  });

  await settle("POST /api/v1/link-preview", pay, `${base}/api/v1/link-preview`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }),
  });

  await settle("POST /api/v1/json/validate", pay, `${base}/api/v1/json/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ json: { ok: true } }),
  });

  await settle("POST /api/v1/screenshot", pay, `${base}/api/v1/screenshot`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com", fullPage: false }),
  });

  await settle("POST /api/v1/pdf", pay, `${base}/api/v1/pdf`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }),
  });

  await settle("POST /api/v1/ship-pack", pay, `${base}/api/v1/ship-pack`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "Bazaar Test", url: "https://example.com" }),
  });

  await settle("POST /api/v1/ship-verify", pay, `${base}/api/v1/ship-verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }),
  });

  await settle("POST /api/v1/compute/money/allocate", pay, `${base}/api/v1/compute/money/allocate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ total: "10.00", weights: [1, 1] }),
  });

  await settle("POST /api/v1/compute/business-days", pay, `${base}/api/v1/compute/business-days`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ start: "2026-01-02", n: 5, country: "US" }),
  });

  console.log("\nSettlements complete (11 routes). Poll indexing in 10–15 min:");
  console.log("  npm run discovery:verify-bazaar");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
