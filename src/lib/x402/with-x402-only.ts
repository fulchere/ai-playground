import { connection, NextRequest, NextResponse } from "next/server";
import { withX402 } from "@x402/next";
import { errors } from "@/lib/api/errors";
import { DISCOVERY_CATALOG_ENTRY } from "@/lib/api/catalog";
import { inspectX402Response } from "@/lib/commerce/log-x402-event";
import {
  getX402ResourceServer,
  isX402Configured,
  x402RouteConfig,
} from "@/lib/x402/server";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, Content-Type, X-Api-Key, Idempotency-Key, PAYMENT-SIGNATURE, PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT",
  "Access-Control-Expose-Headers":
    "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-ForgeKit-X402",
};

function withCors(response: Response): Response {
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    response.headers.set(k, v);
  }
  return response;
}

/**
 * Pure x402 gate (no API-key credit path). Used for discovery roots
 * probed by agent-readiness scanners (GET /api, GET /api/v1).
 */
export function withX402Only(
  handler: (request: NextRequest) => Promise<NextResponse>,
  options: { price: string; description: string; mimeType?: string },
) {
  return async (request: Request): Promise<Response> => {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (!isX402Configured()) {
      return withCors(
        errors.internal(
          "x402 is not configured. Set X402_PAY_TO_ADDRESS (Base wallet).",
        ),
      );
    }

    // Bail out of Cache Components prerender before withX402 starts the
    // facilitator /supported fetch (eager syncFacilitatorOnStart).
    await connection();

    try {
      const server = await getX402ResourceServer();
      const wrapped = withX402(
        handler,
        x402RouteConfig(options),
        server,
      );
      const nextReq =
        request instanceof NextRequest
          ? request
          : new NextRequest(request.url, request);
      const response = withCors(await wrapped(nextReq));

      inspectX402Response(response, {
        operation: "discovery",
        routePath: new URL(request.url).pathname,
        amountUsdcMicro: DISCOVERY_CATALOG_ENTRY.x402PriceMicro,
        settled: false,
        request,
      });

      return response;
    } catch (err) {
      const detail = err instanceof Error ? err.message : "x402 error";
      return withCors(errors.internal(detail));
    }
  };
}
