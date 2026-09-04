import { errors } from "@/lib/api/errors";
import { withApiAuth } from "@/lib/api/middleware";
import { recordUsage } from "@/lib/api/usage";
import { AEP_CREDIT_WEIGHT, AEP_DISCLAIMER } from "@/lib/evidence/constants";
import {
  getEvidenceEntitlement,
  isEntitlementBillable,
  tryConsumeEvidenceAllowance,
} from "@/lib/evidence/entitlements";
import { createEvidencePackJob } from "@/lib/evidence/process";
import { evidencePackCreateSchema } from "@/lib/evidence/schema";
import { listEvidencePacksForUser } from "@/lib/evidence/store";
import type { EvidencePackStatus } from "@/lib/evidence/types";
import { assertSafeUrl } from "@/lib/ssrf";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { watermarkMeta } from "@/lib/watermark";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const maxDuration = 300;

function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://useforgekit.dev"
  );
}

function packListItem(
  pack: Awaited<ReturnType<typeof listEvidencePacksForUser>>[number],
  origin: string,
) {
  const purged = Boolean(pack.binariesPurgedAt);
  const ready = pack.status === "completed";
  return {
    id: pack.id,
    status: pack.status,
    pack_type: pack.packType,
    url: pack.url,
    final_url: pack.finalUrl,
    retention_days: pack.retentionDays,
    retained_until: pack.retainedUntil,
    binaries_purged_at: pack.binariesPurgedAt,
    pack_root_sha256: pack.packRootSha256,
    credits_charged: pack.creditsCharged,
    created_at: pack.createdAt,
    completed_at: pack.completedAt,
    verify_url: `${origin}/verify/${pack.id}`,
    archive_available: ready && !purged,
    artifacts: ready
      ? {
          certificate_url: `/api/v1/evidence-packs/${pack.id}/certificate`,
          archive_url:
            ready && !purged
              ? `/api/v1/evidence-packs/${pack.id}/archive`
              : null,
        }
      : null,
  };
}

/** List packs for the authenticated API key owner (free — no credit charge). */
export const GET = withApiAuth("evidencePack", async ({ auth, request }) => {
  if (!auth.userId) {
    return errors.badRequest("API key is not linked to a user account");
  }

  const url = new URL(request.url);
  const limit = Number(url.searchParams.get("limit") ?? "20");
  const before = url.searchParams.get("before") ?? undefined;
  const statusParam = url.searchParams.get("status") ?? undefined;
  const status = statusParam as EvidencePackStatus | undefined;
  if (
    status &&
    !["pending", "processing", "completed", "failed"].includes(status)
  ) {
    return errors.badRequest("Invalid status filter");
  }

  const packs = await listEvidencePacksForUser(auth.userId, {
    limit,
    before,
    status,
  });
  const origin = siteOrigin();
  const nextBefore =
    packs.length > 0 ? packs[packs.length - 1]!.createdAt : null;

  return Response.json(
    {
      packs: packs.map((p) => packListItem(p, origin)),
      next_before: packs.length >= Math.min(Math.max(limit || 20, 1), 50)
        ? nextBefore
        : null,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
});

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

    let creditsCharged = AEP_CREDIT_WEIGHT;
    let included = false;
    let retentionDays = parsed.data.retention_days;

    if (!x402Paid && auth.userId) {
      const consumed = await tryConsumeEvidenceAllowance(auth.userId);
      if (consumed.included) {
        included = true;
        creditsCharged = 0;
        if (retentionDays === undefined) {
          retentionDays = consumed.entitlement.defaultRetentionDays;
        }
      } else {
        const usage = await recordUsage(
          auth,
          "evidencePack",
          1,
          request.headers.get("idempotency-key") ?? undefined,
        );
        if (!usage.ok) return errors.usageDenied(usage);

        if (retentionDays === undefined) {
          const ent = await getEvidenceEntitlement(auth.userId);
          if (isEntitlementBillable(ent)) {
            retentionDays = ent.defaultRetentionDays;
          }
        }
      }
    } else if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "evidencePack",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    // Still emit a zero-credit usage row for allowance packs (growth catalog).
    if (included && auth.userId) {
      await recordUsage(
        auth,
        "evidencePack",
        0,
        request.headers.get("idempotency-key")
          ? `${request.headers.get("idempotency-key")}-included`
          : undefined,
      ).catch(() => undefined);
    }

    // Log allowance packs in usage_events at 0 credits for growth metrics.
    if (included && auth.userId && isSupabaseServiceConfigured()) {
      const supabase = createServiceClient();
      await supabase.from("usage_events").insert({
        user_id: auth.userId,
        api_key_id: auth.apiKeyId,
        operation: "evidencePack",
        credits: 0,
        idempotency_key: request.headers.get("idempotency-key")
          ? `${request.headers.get("idempotency-key")}-included`
          : null,
      });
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
        retention_days: retentionDays,
        metadata: parsed.data.metadata,
        webhook_url: parsed.data.webhook_url,
      },
      { userId: auth.userId, creditsCharged },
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
        credits_charged: creditsCharged,
        included,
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
