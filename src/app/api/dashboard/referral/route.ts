import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";

export async function GET() {
  const session = await requireSessionUser();
  if ("error" in session) return session.error;

  const { supabase, user } = session;

  const { data: profile } = await supabase
    .from("profiles")
    .select("referral_code")
    .eq("id", user.id)
    .single();

  const { data: events } = await supabase
    .from("referral_events")
    .select("status")
    .eq("referrer_id", user.id);

  const pending = events?.filter((e) => e.status === "pending" || e.status === "escrow").length ?? 0;
  const granted = events?.filter((e) => e.status === "granted").length ?? 0;

  return NextResponse.json({
    referralCode: profile?.referral_code,
    pending,
    granted,
  });
}
