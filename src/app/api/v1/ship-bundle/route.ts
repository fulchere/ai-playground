import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { shipBundleSchema } from "@/lib/schemas/api";
import { runShipBundle } from "@/lib/ship/bundle";
import { assertSafeUrl, checkScanRateLimit } from "@/lib/ssrf";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const maxDuration = 60;

function clientOrigin(request: Request): string | null {
  return request.headers.get("x-forgekit-origin");
}

export const POST = withPaidRoute(
  "shipBundle",
  async ({ auth, request, x402Paid }) => {
    const scanRl = await checkScanRateLimit(request);
    if (!scanRl.allowed) {
      return errors.rateLimited(3600);
    }

    const body = await request.json();
    const parsed = shipBundleSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    try {
      assertSafeUrl(parsed.data.url);
      if (parsed.data.logoUrl) assertSafeUrl(parsed.data.logoUrl);
    } catch (e) {
      return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "shipBundle",
        1,
        request.headers.get("idempotency-key") ?? undefined,
        clientOrigin(request),
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const result = await runShipBundle(parsed.data);
    return Response.json(result);
  },
  {
    price: X402_PRICES.shipBundle,
    description:
      "ForgeKit Ship Bundle — pack generation + live audit + certificate image",
    mimeType: "application/json",
  },
);
