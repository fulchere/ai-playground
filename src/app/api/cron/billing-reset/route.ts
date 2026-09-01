import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { FREE_TIER_CREDITS } from "@/lib/pricing";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { clearUsageAlertsForUser } from "@/lib/alerts/usage-alerts";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
  }

  const supabase = createServiceClient();
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id")
    .eq("account_type", "free");

  let reset = 0;
  for (const profile of profiles ?? []) {
    await supabase
      .from("profiles")
      .update({
        free_credits_remaining: FREE_TIER_CREDITS,
        free_credits_reset_at: new Date().toISOString(),
        credits_used_this_period: 0,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id);

    await supabase.from("credit_transactions").insert({
      user_id: profile.id,
      amount: FREE_TIER_CREDITS,
      balance_after: FREE_TIER_CREDITS,
      type: "free_monthly_reset",
      reference_id: `reset-${new Date().toISOString().slice(0, 7)}-${profile.id}`,
      metadata: {},
    });

    await clearUsageAlertsForUser(profile.id);
    reset++;
  }

  return NextResponse.json({ ok: true, reset });
}
