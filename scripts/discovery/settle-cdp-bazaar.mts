#!/usr/bin/env npx tsx
/**
 * Settle QR + OG x402 payments through CDP so routes index on CDP Bazaar.
 *
 * Prerequisites (in .env.local or env):
 *   CDP_API_KEY_ID, CDP_API_KEY_SECRET, CDP_WALLET_SECRET
 *   Server prod must use the same CDP API keys (CDP facilitator, not PayAI).
 *
 * Usage:
 *   npx tsx scripts/discovery/settle-cdp-bazaar.mts
 *   FORGEKIT_URL=https://useforgekit.dev npx tsx scripts/discovery/settle-cdp-bazaar.mts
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
    const paymentRequired = res.headers.get("payment-required");
    let hint = "";
    if (res.status === 402 && paymentRequired) {
      try {
        const decoded = JSON.parse(
          Buffer.from(paymentRequired, "base64").toString("utf8"),
        ) as { error?: string };
        if (decoded.error?.includes("execution reverted")) {
          hint =
            " — payer wallet likely has no USDC on Base; fund the address printed above (~$0.01)";
        } else if (decoded.error) {
          hint = ` — ${decoded.error}`;
        }
      } catch {
        /* ignore decode errors */
      }
    }
    throw new Error(
      `${label} failed: ${res.status} ${body.slice(0, 300)}${hint}`,
    );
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

  const fetchWithPayment = wrapFetchWithPayment(fetch, client);

  await settle(
    "GET /api/v1/qr",
    fetchWithPayment,
    `${base}/api/v1/qr?data=${encodeURIComponent("https://example.com")}`,
  );

  await settle(
    "POST /api/v1/og",
    fetchWithPayment,
    `${base}/api/v1/og`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "ForgeKit Bazaar",
        description: "CDP settlement test",
      }),
    },
  );

  console.log("\nSettlements complete. Poll indexing in 10–15 min:");
  console.log("  ./scripts/discovery/verify-cdp-bazaar.sh");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
