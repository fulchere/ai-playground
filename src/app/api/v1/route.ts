import { NextResponse } from "next/server";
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
          "/api/v1/qr": { price: "$0.001", network: "eip155:8453" },
          "/api/v1/og": { price: "$0.003", network: "eip155:8453" },
        },
      },
    });
  },
  {
    price: "$0.001",
    description: "ForgeKit API catalog (x402 discovery)",
    mimeType: "application/json",
  },
);
