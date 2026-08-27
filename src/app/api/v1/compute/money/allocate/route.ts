import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { allocateMoney } from "@/lib/compute/money";
import { moneyAllocateSchema } from "@/lib/schemas/api";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const POST = withPaidRoute(
  "moneyAllocate",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = moneyAllocateSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "moneyAllocate",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    try {
      const result = allocateMoney(
        parsed.data.total,
        parsed.data.weights,
        parsed.data.decimals,
      );
      return Response.json({
        ...result,
        mode: parsed.data.mode,
      });
    } catch (e) {
      return errors.badRequest(e instanceof Error ? e.message : "Allocate failed");
    }
  },
  {
    price: X402_PRICES.moneyAllocate,
    description: "ForgeKit money allocate (largest remainder, exact sum)",
    mimeType: "application/json",
  },
);
