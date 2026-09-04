import { errors } from "@/lib/api/errors";
import { withApiAuth } from "@/lib/api/middleware";
import { AEP_DISCLAIMER } from "@/lib/evidence/constants";
import { getEvidencePack } from "@/lib/evidence/store";

export const maxDuration = 60;

function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://useforgekit.dev"
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  return withApiAuth("evidencePack", async ({ auth }) => {
    if (!id?.startsWith("aep_")) {
      return errors.badRequest("Invalid pack id");
    }

    const pack = await getEvidencePack(id);
    if (!pack) return errors.notFound("Evidence pack not found");
    if (pack.userId && pack.userId !== auth.userId) {
      return errors.unauthorized();
    }

    const origin = siteOrigin();
    return Response.json(
      {
        id: pack.id,
        status: pack.status,
        pack_type: pack.packType,
        url: pack.url,
        final_url: pack.finalUrl,
        credits_charged: pack.creditsCharged,
        retention_days: pack.retentionDays,
        retained_until: pack.retainedUntil,
        binaries_purged_at: pack.binariesPurgedAt,
        pack_root_sha256: pack.packRootSha256,
        hashes: pack.manifest
          ? {
              pack_root_sha256: pack.manifest.pack_root_sha256,
              artifacts: Object.fromEntries(
                pack.manifest.artifacts.map((a) => [a.name, a.sha256]),
              ),
            }
          : null,
        timestamp: pack.manifest?.timestamps.rfc3161 ?? null,
        verify_url: `${origin}/verify/${pack.id}`,
        archive_available:
          pack.status === "completed" && !pack.binariesPurgedAt,
        artifacts:
          pack.status === "completed"
            ? {
                certificate_url: `/api/v1/evidence-packs/${pack.id}/certificate`,
                archive_url: pack.binariesPurgedAt
                  ? null
                  : `/api/v1/evidence-packs/${pack.id}/archive`,
              }
            : null,
        error: pack.error,
        disclaimer: AEP_DISCLAIMER,
        created_at: pack.createdAt,
        completed_at: pack.completedAt,
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  })(request);
}
