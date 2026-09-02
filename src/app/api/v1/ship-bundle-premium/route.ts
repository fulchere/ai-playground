import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { createJob } from "@/lib/jobs";
import { shipBundlePremiumSchema } from "@/lib/schemas/api";
import { runShipBundle } from "@/lib/ship/bundle";
import { assertSafeUrl, checkScanRateLimit } from "@/lib/ssrf";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const maxDuration = 90;

function clientOrigin(request: Request): string | null {
  return request.headers.get("x-forgekit-origin");
}

export const POST = withPaidRoute(
  "shipBundlePremium",
  async ({ auth, request, x402Paid }) => {
    const scanRl = await checkScanRateLimit(request);
    if (!scanRl.allowed) {
      return errors.rateLimited(3600);
    }

    const body = await request.json();
    const parsed = shipBundlePremiumSchema.safeParse(body);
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
        "shipBundlePremium",
        1,
        request.headers.get("idempotency-key") ?? undefined,
        clientOrigin(request),
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const bundle = await runShipBundle(parsed.data);
    const job = createJob(
      "screenshot",
      {
        url: parsed.data.url,
        fullPage: parsed.data.screenshotFullPage,
        watermark: auth.watermark,
      },
      { userId: auth.userId },
    );

    return new Response(
      JSON.stringify({
        ...bundle,
        screenshotJob: {
          jobId: job.id,
          status: job.status,
          poll: `/api/v1/jobs/${job.id}`,
        },
      }),
      {
        status: 202,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "private, no-store",
          Location: `/api/v1/jobs/${job.id}`,
          "X-Job-Id": job.id,
        },
      },
    );
  },
  {
    price: X402_PRICES.shipBundlePremium,
    description:
      "ForgeKit Ship Bundle Premium — pack + live audit + certificate + async screenshot",
    mimeType: "application/json",
  },
);
