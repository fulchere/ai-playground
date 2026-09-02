import { connection, NextRequest, NextResponse } from "next/server";
import { withX402FromHTTPServer, x402HTTPResourceServer } from "@x402/next";
import { extractApiKey, type ApiAuthContext } from "@/lib/api/auth";
import { errors } from "@/lib/api/errors";
import { withApiAuth, type ApiHandler } from "@/lib/api/middleware";
import { getCatalogEntry } from "@/lib/api/catalog";
import { inspectX402Response } from "@/lib/commerce/log-x402-event";
import type { OperationType } from "@/lib/pricing";
import {
  getX402ResourceServer,
  isX402Configured,
  X402_AGENT_AUTH,
  x402RouteConfig,
} from "@/lib/x402/server";
import type { DeclareDiscoveryExtensionInput } from "@x402/extensions/bazaar";
import { getRouteDiscovery } from "@/lib/x402/discovery";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, Content-Type, X-Api-Key, Idempotency-Key, PAYMENT-SIGNATURE, PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT",
  "Access-Control-Expose-Headers":
    "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-ForgeKit-X402, X-ForgeKit-Operation, EXTENSION-RESPONSES",
};

function withCors(response: Response): Response {
  for (const [k, v] of Object.entries(CORS_HEADERS)) {
    response.headers.set(k, v);
  }
  return response;
}

function toNextResponse(response: Response): NextResponse {
  if (response instanceof NextResponse) return response;
  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

type PaidRouteOptions = {
  price: string;
  description: string;
  mimeType?: string;
  discovery?: DeclareDiscoveryExtensionInput;
};

function buildRouteConfig(
  operation: OperationType,
  method: "GET" | "POST",
  options: PaidRouteOptions,
) {
  const discovery =
    options.discovery ?? getRouteDiscovery(operation, method);
  return x402RouteConfig({
    price: options.price,
    description: options.description,
    mimeType: options.mimeType,
    discovery,
  });
}

/**
 * Dual-path: API key → credit metering via withApiAuth;
 * otherwise real x402 (402 challenge or verify+settle via facilitator).
 */
export function withPaidRoute(
  operation: OperationType,
  handler: ApiHandler,
  options: PaidRouteOptions,
  method: "GET" | "POST" = "POST",
) {
  const apiKeyHandler = withApiAuth(operation, handler);
  const demoHandler = withApiAuth(operation, handler, { allowAnonymous: true });

  return async (request: Request): Promise<Response> => {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (extractApiKey(request)) {
      return apiKeyHandler(request);
    }

    const demoRes = await demoHandler(request);
    if (demoRes.status !== 401) {
      return demoRes;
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
      const routePath = new URL(request.url).pathname;
      const catalog = getCatalogEntry(operation);
      let settled = false;

      const x402Handler = async (req: NextRequest) => {
        settled = true;
        const response = await handler({
          auth: X402_AGENT_AUTH as ApiAuthContext,
          request: req,
          x402Paid: true,
        });
        const next = toNextResponse(response);
        next.headers.set("X-ForgeKit-Operation", operation);
        next.headers.set("X-ForgeKit-X402", "true");
        return next;
      };

      const routeConfig = buildRouteConfig(operation, method, options);
      // withX402() registers routes as "*" which breaks Bazaar routeTemplate metadata.
      const httpServer = new x402HTTPResourceServer(server, {
        [routePath]: routeConfig,
      });
      const wrapped = withX402FromHTTPServer(x402Handler, httpServer);

      const nextReq =
        request instanceof NextRequest
          ? request
          : new NextRequest(request.url, request);
      const response = withCors(await wrapped(nextReq));

      inspectX402Response(response, {
        operation,
        routePath,
        amountUsdcMicro: catalog?.x402PriceMicro ?? 0,
        settled,
        request,
      });

      return response;
    } catch (err) {
      const detail = err instanceof Error ? err.message : "x402 error";
      return withCors(errors.internal(detail));
    }
  };
}
