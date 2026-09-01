import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";

export async function GET() {
  const auth = await requireSessionUser();
  if ("error" in auth) return auth.error;

  const { data: purchases } = await auth.supabase
    .from("credit_purchases")
    .select("id, pack_id, amount_usd_cents, credits_granted, status, created_at")
    .eq("user_id", auth.user.id)
    .eq("status", "completed")
    .order("created_at", { ascending: false })
    .limit(20);

  return NextResponse.json({
    purchases: (purchases ?? []).map((p) => ({
      id: p.id,
      packId: p.pack_id,
      amountUsdCents: p.amount_usd_cents,
      creditsGranted: p.credits_granted,
      status: p.status,
      createdAt: p.created_at,
    })),
  });
}
