import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import {
  addBusinessDays,
  countBusinessDays,
  type CountryCode,
} from "@/lib/compute/business-days";
import { businessDaysSchema } from "@/lib/schemas/api";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const POST = withPaidRoute(
  "businessDays",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = businessDaysSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "businessDays",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    const country = parsed.data.country as CountryCode;
    const extras = parsed.data.extraHolidays ?? [];

    if (parsed.data.end) {
      return Response.json(
        countBusinessDays(parsed.data.start, parsed.data.end, country, extras),
      );
    }

    return Response.json(
      addBusinessDays(parsed.data.start, parsed.data.n ?? 0, country, extras),
    );
  },
  {
    price: X402_PRICES.businessDays,
    description: "ForgeKit business-day add/count with holiday calendars",
    mimeType: "application/json",
  },
);
