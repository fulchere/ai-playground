import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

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
