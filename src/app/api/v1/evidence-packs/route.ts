import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { AEP_CREDIT_WEIGHT, AEP_DISCLAIMER } from "@/lib/evidence/constants";
import { createEvidencePackJob } from "@/lib/evidence/process";
import { evidencePackCreateSchema } from "@/lib/evidence/schema";
import { assertSafeUrl } from "@/lib/ssrf";
import { watermarkMeta } from "@/lib/watermark";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const maxDuration = 300;

export const POST = withPaidRoute(
  "evidencePack",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = evidencePackCreateSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    try {
      assertSafeUrl(parsed.data.url);
      if (parsed.data.webhook_url) assertSafeUrl(parsed.data.webhook_url);
    } catch (e) {
      return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "evidencePack",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const pack = await createEvidencePackJob(
      {
        url: parsed.data.url,
        pack_type: parsed.data.pack_type,
        viewport: parsed.data.viewport
          ? {
              width: parsed.data.viewport.width ?? 1440,
              height: parsed.data.viewport.height ?? 900,
            }
          : undefined,
        full_page: parsed.data.full_page,
        retention_days: parsed.data.retention_days,
        metadata: parsed.data.metadata,
        webhook_url: parsed.data.webhook_url,
      },
      { userId: auth.userId },
    );

    const headers: Record<string, string> = {
      Location: `/api/v1/evidence-packs/${pack.id}`,
      "X-Pack-Id": pack.id,
    };
    if (auth.watermark) Object.assign(headers, watermarkMeta());

    return new Response(
      JSON.stringify({
        id: pack.id,
        status: pack.status,
        credits_charged: AEP_CREDIT_WEIGHT,
        poll: `/api/v1/evidence-packs/${pack.id}`,
        disclaimer: AEP_DISCLAIMER,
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
    price: X402_PRICES.evidencePack,
    description:
      "ForgeKit Evidence Pack — tamper-evident URL capture (not an affidavit)",
    mimeType: "application/json",
  },
);
