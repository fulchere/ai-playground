import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { shipPackSchema } from "@/lib/schemas/api";
import { buildShipPack } from "@/lib/ship/pack";
import { assertSafeUrl } from "@/lib/ssrf";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const POST = withPaidRoute(
  "shipPack",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = shipPackSchema.safeParse(body);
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
        "shipPack",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    return Response.json(buildShipPack(parsed.data));
  },
  {
    price: X402_PRICES.shipPack,
    description: "ForgeKit ShipPack — robots/sitemap/llms/manifest for agents",
    mimeType: "application/json",
  },
);
