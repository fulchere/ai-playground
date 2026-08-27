import { NextResponse } from "next/server";
import { withX402Only } from "@/lib/x402/with-x402-only";

/** Probed by isitagentready for commerce.x402 (expects HTTP 402). */
export const GET = withX402Only(
  async () => {
    const app = process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";
    return NextResponse.json({
      name: "ForgeKit",
      api: `${app}/api/v1`,
      docs: `${app}/docs`,
    });
  },
  {
    price: "$0.001",
    description: "ForgeKit API root (x402 discovery)",
    mimeType: "application/json",
  },
);
