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
  options?: { allowAnonymous?: boolean },
) {
  return async (request: Request): Promise<Response> => {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers":
        "Authorization, Content-Type, X-Api-Key, Idempotency-Key, PAYMENT-SIGNATURE, PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const apiKey = extractApiKey(request);
    const origin = request.headers.get("origin");
    let auth = await authenticateApiKey(apiKey, { origin, operation });

    if (!auth && options?.allowAnonymous) {
      const isPlayground =
        request.headers.get("x-forgekit-playground") === "1";
      if (!isPlayground) {
        const res = errors.unauthorized();
        Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
        return res;
      }
      const ip =
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
        "unknown";
      if (checkDemoRateLimit(ip)) {
        auth = await authenticateDemoKey(operation);
      }
    }

    if (!auth) {
      const res = errors.unauthorized();
      Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
      return res;
    }

    let limitOverride: number | undefined;
    if (operation === "evidencePack" && auth.userId) {
      const { getEvidenceEntitlement, isEntitlementBillable } = await import(
        "@/lib/evidence/entitlements"
      );
      const { getEvidencePlan } = await import("@/lib/evidence/plans");
      const ent = await getEvidenceEntitlement(auth.userId);
      if (isEntitlementBillable(ent)) {
        limitOverride = getEvidencePlan(ent.plan).rateLimitPerMin;
      }
    }

    const rl = checkRateLimit(auth.userId, auth.accountType, limitOverride);
    if (!rl.allowed) {
      const res = errors.rateLimited(rl.retryAfter ?? 60);
      Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
      return res;
    }

    try {
      const response = await handler({ auth, request, x402Paid: false });
      Object.entries(corsHeaders).forEach(([k, v]) =>
        response.headers.set(k, v),
      );
      response.headers.set("X-ForgeKit-Operation", operation);
      return response;
    } catch (err) {
      const detail = err instanceof Error ? err.message : "Unknown error";
      const res = errors.internal(detail);
      Object.entries(corsHeaders).forEach(([k, v]) => res.headers.set(k, v));
      return res;
    }
  };
}
