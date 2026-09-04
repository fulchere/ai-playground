import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import { listEvidencePacksForUser } from "@/lib/evidence/store";
import type { EvidencePackStatus } from "@/lib/evidence/types";

function siteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://useforgekit.dev"
  );
}

export async function GET(request: Request) {
  const auth = await requireSessionUser();
  if ("error" in auth) return auth.error;

  const url = new URL(request.url);
  const limit = Number(url.searchParams.get("limit") ?? "20");
  const before = url.searchParams.get("before") ?? undefined;
  const statusParam = url.searchParams.get("status") ?? undefined;
  const status = statusParam as EvidencePackStatus | undefined;

  const packs = await listEvidencePacksForUser(auth.user.id, {
    limit,
    before,
    status,
  });
  const origin = siteOrigin();
  const clamped = Math.min(Math.max(limit || 20, 1), 50);

  return NextResponse.json({
    packs: packs.map((pack) => {
      const purged = Boolean(pack.binariesPurgedAt);
      const ready = pack.status === "completed";
      return {
        id: pack.id,
        status: pack.status,
        packType: pack.packType,
        url: pack.url,
        finalUrl: pack.finalUrl,
        retentionDays: pack.retentionDays,
        retainedUntil: pack.retainedUntil,
        binariesPurgedAt: pack.binariesPurgedAt,
        packRootSha256: pack.packRootSha256,
        creditsCharged: pack.creditsCharged,
        createdAt: pack.createdAt,
        completedAt: pack.completedAt,
        verifyUrl: `${origin}/verify/${pack.id}`,
        archiveAvailable: ready && !purged,
        archiveUrl: ready && !purged
          ? `/api/dashboard/evidence-packs/${pack.id}/archive`
          : null,
        certificateUrl: ready
          ? `/api/dashboard/evidence-packs/${pack.id}/certificate`
          : null,
      };
    }),
    nextBefore:
      packs.length >= clamped ? packs[packs.length - 1]!.createdAt : null,
  });
}
