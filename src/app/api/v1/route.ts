import { NextResponse } from "next/server";
import { X402_PRICES } from "@/lib/x402/prices";
import { withX402Only } from "@/lib/x402/with-x402-only";

/** Probed by isitagentready for commerce.x402 (expects HTTP 402). */
export const GET = withX402Only(
  async () => {
    const app = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
    return NextResponse.json({
      name: "ForgeKit API",
      version: "1.0.0",
      docs: `${app}/docs`,
      openapi: `${app}/openapi.json`,
      agent: `${app}/.well-known/agent.json`,
      x402: {
        endpoints: {
          "/api/v1/qr": { price: X402_PRICES.qr, network: "eip155:8453" },
          "/api/v1/og": { price: X402_PRICES.og, network: "eip155:8453" },
          "/api/v1/link-preview": {
            price: X402_PRICES.linkPreview,
            network: "eip155:8453",
          },
          "/api/v1/json/validate": {
            price: X402_PRICES.jsonValidate,
            network: "eip155:8453",
          },
          "/api/v1/screenshot": {
            price: X402_PRICES.screenshot,
            network: "eip155:8453",
          },
          "/api/v1/pdf": { price: X402_PRICES.pdf, network: "eip155:8453" },
          "/api/v1/ship-pack": {
            price: X402_PRICES.shipPack,
            network: "eip155:8453",
          },
          "/api/v1/ship-verify": {
            price: X402_PRICES.shipVerify,
            network: "eip155:8453",
          },
          "/api/v1/compute/money/allocate": {
            price: X402_PRICES.moneyAllocate,
            network: "eip155:8453",
          },
          "/api/v1/compute/business-days": {
            price: X402_PRICES.businessDays,
            network: "eip155:8453",
          },
          "/api/v1/qr/decode": {
            price: X402_PRICES.qrDecode,
            network: "eip155:8453",
          },
        },
      },
    });
  },
  {
    price: X402_PRICES.qr,
    description: "ForgeKit API catalog (x402 discovery)",
    mimeType: "application/json",
  },
);
