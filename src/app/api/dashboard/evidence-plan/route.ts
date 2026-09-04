import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import { AEP_CREDIT_WEIGHT } from "@/lib/evidence/constants";
import { getEvidenceEntitlement } from "@/lib/evidence/entitlements";

export async function GET() {
  const session = await requireSessionUser();
  if ("error" in session) return session.error;

  const entitlement = await getEvidenceEntitlement(session.user.id);

  return NextResponse.json({
    plan: entitlement?.plan ?? null,
    status: entitlement?.status ?? null,
    packsPerMonth: entitlement?.packsPerMonth ?? 0,
    packsUsedPeriod: entitlement?.packsUsedPeriod ?? 0,
    packsRemaining: entitlement?.packsRemaining ?? 0,
    periodEnd: entitlement?.periodEnd ?? null,
    defaultRetentionDays: entitlement?.defaultRetentionDays ?? null,
    paygCreditsPerPack: AEP_CREDIT_WEIGHT,
  });
}
