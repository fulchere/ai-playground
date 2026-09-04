import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import { getEvidenceEntitlement } from "@/lib/evidence/entitlements";
import { listEvidencePacksForUser } from "@/lib/evidence/store";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await requireSessionAdmin();
  if ("error" in session) return session.error;

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  if (!id) {
    return NextResponse.json({ error: "Missing user id" }, { status: 400 });
  }

  const entitlement = await getEvidenceEntitlement(id);
  const packs = await listEvidencePacksForUser(id, { limit: 8 });

  const supabase = createServiceClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email")
    .eq("id", id)
    .maybeSingle();

  return NextResponse.json({
    userId: id,
    email: profile?.email ?? null,
    evidence: entitlement
      ? {
          plan: entitlement.plan,
          status: entitlement.status,
          packsUsedPeriod: entitlement.packsUsedPeriod,
          packsPerMonth: entitlement.packsPerMonth,
          packsRemaining: entitlement.packsRemaining,
          periodEnd: entitlement.periodEnd,
        }
      : null,
    packs: packs.map((p) => ({
      id: p.id,
      status: p.status,
      url: p.url,
      createdAt: p.createdAt,
      creditsCharged: p.creditsCharged,
    })),
  });
}
