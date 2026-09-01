import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { createJob } from "@/lib/jobs";
import { pdfSchema } from "@/lib/schemas/api";
import { assertSafeUrl } from "@/lib/ssrf";
import { watermarkMeta } from "@/lib/watermark";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const maxDuration = 300;

export const POST = withPaidRoute(
  "pdf",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = pdfSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    if (parsed.data.url) {
      try {
        assertSafeUrl(parsed.data.url);
      } catch (e) {
        return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
      }
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "pdf",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const job = createJob("pdf", {
      ...parsed.data,
      watermark: auth.watermark,
    }, { userId: auth.userId });

    const headers: Record<string, string> = {
      Location: `/api/v1/jobs/${job.id}`,
      "X-Job-Id": job.id,
    };
    if (auth.watermark) Object.assign(headers, watermarkMeta());

    return new Response(
      JSON.stringify({
        jobId: job.id,
        status: job.status,
        poll: `/api/v1/jobs/${job.id}`,
      }),
      {
        status: 202,
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "private, no-store",
          ...headers,
        },
      },
    );
  },
  {
    price: X402_PRICES.pdf,
    description: "ForgeKit PDF (URL or HTML → PDF)",
    mimeType: "application/json",
  },
);
