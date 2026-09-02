import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { shipVerifySchema } from "@/lib/schemas/api";
import { verifyShip } from "@/lib/ship/pack";
import { assertSafeUrl, checkScanRateLimit } from "@/lib/ssrf";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const maxDuration = 45;

export const POST = withPaidRoute(
  "shipVerify",
  async ({ auth, request, x402Paid }) => {
    const scanRl = await checkScanRateLimit(request);
    if (!scanRl.allowed) {
      return errors.rateLimited(3600);
    }

    const body = await request.json();
    const parsed = shipVerifySchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    try {
      assertSafeUrl(parsed.data.url);
    } catch (e) {
      return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "shipVerify",
        1,
        request.headers.get("idempotency-key") ?? undefined,
        request.headers.get("x-forgekit-origin"),
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const result = await verifyShip(parsed.data.url);
    return Response.json(result);
  },
  {
    price: X402_PRICES.shipVerify,
    description: "ForgeKit ShipVerify - post-ship SEO/OG/agent discovery gate",
    mimeType: "application/json",
  },
);
