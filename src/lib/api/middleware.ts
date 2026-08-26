import { authenticateApiKey, extractApiKey, type ApiAuthContext } from "@/lib/api/auth";
import { errors } from "@/lib/api/errors";
import { checkRateLimit } from "@/lib/api/rate-limit";
import type { OperationType } from "@/lib/pricing";

export type ApiHandlerContext = {
  auth: ApiAuthContext;
  request: Request;
  x402Paid?: boolean;
};

export type ApiHandler = (ctx: ApiHandlerContext) => Promise<Response>;

const X402_AGENT_AUTH: ApiAuthContext = {
  userId: "x402-agent",
  apiKeyId: null,
  tierId: "build",
  watermark: false,
  stripeCustomerId: null,
  creditsUsed: 0,
  includedCredits: Infinity,
  keyType: "secret",
  allowedOrigins: [],
};

const demoRateLimit = new Map<string, { count: number; resetAt: number }>();
const DEMO_LIMIT = 10;
const DEMO_WINDOW_MS = 60 * 60 * 1000;

function checkDemoRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = demoRateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    demoRateLimit.set(ip, { count: 1, resetAt: now + DEMO_WINDOW_MS });
    return true;
  }
  if (entry.count >= DEMO_LIMIT) return false;
  entry.count++;
  return true;
}

async function authenticateDemoKey(
  operation: OperationType,
): Promise<ApiAuthContext | null> {
  const demoKey = process.env.FORGEKIT_DEMO_API_KEY?.trim();
  if (!demoKey) return null;
  return authenticateApiKey(demoKey, { operation });
}

export function withApiAuth(
  operation: OperationType,
  handler: ApiHandler,
  options?: { allowAnonymous?: boolean; x402?: boolean },
) {
  return async (request: Request): Promise<Response> => {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers":
        "Authorization, Content-Type, X-Api-Key, Idempotency-Key, PAYMENT-SIGNATURE",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const apiKey = extractApiKey(request);
    const origin = request.headers.get("origin");
    let auth = await authenticateApiKey(apiKey, { origin, operation });
    let x402Paid = false;

    if (!auth && options?.allowAnonymous) {
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        "unknown";
      if (checkDemoRateLimit(ip)) {
        auth = await authenticateDemoKey(operation);
      }
    }

    if (!auth && options?.x402) {
      const paymentSig = request.headers.get("PAYMENT-SIGNATURE");
      if (paymentSig) {
        auth = { ...X402_AGENT_AUTH };
        x402Paid = true;
      }
    }

    if (!auth && !options?.allowAnonymous) {
      if (options?.x402) {
        const res = errors.paymentRequired(
          `x402 payment required. Price: ${operation === "qr" ? "$0.001" : "$0.003"} USDC on Base. Send PAYMENT-SIGNATURE header after payment.`,
        );
        Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
        return res;
      }
      const res = errors.unauthorized();
      Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
      return res;
    }

    if (auth && auth.userId !== "x402-agent") {
      const rl = checkRateLimit(auth.userId, auth.tierId);
      if (!rl.allowed) {
        const res = errors.rateLimited(rl.retryAfter ?? 60);
        Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
        return res;
      }
    }

    try {
      if (!auth) {
        return errors.unauthorized();
      }
      const response = await handler({ auth, request, x402Paid });
      Object.entries(corsHeaders).forEach(([k, v]) =>
        response.headers.set(k, v),
      );
      response.headers.set("X-ForgeKit-Operation", operation);
      if (x402Paid) response.headers.set("X-ForgeKit-X402", "true");
      return response;
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Unknown error";
      const res = errors.internal(detail);
      Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
      return res;
    }
  };
}
