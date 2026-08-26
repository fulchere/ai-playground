import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getTierById } from "@/lib/pricing";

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
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const tier = getTierById(profile.subscription_tier);
  const creditsUsed = Number(profile.credits_used_this_period);
  const included = profile.included_credits;
  const usagePercent = Math.round((creditsUsed / included) * 100);

  const { data: recentUsage } = await supabase
    .from("usage_events")
    .select("operation, credits, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  let alert: string | null = null;
  if (usagePercent >= 100) alert = "limit_reached";
  else if (usagePercent >= 90) alert = "90_percent";
  else if (usagePercent >= 75) alert = "75_percent";
  else if (usagePercent >= 50) alert = "50_percent";

  return NextResponse.json({
    tier: profile.subscription_tier,
    tierName: tier.name,
    creditsUsed,
    includedCredits: included,
    usagePercent,
    alert,
    subscriptionStatus: profile.subscription_status,
    recentUsage: recentUsage ?? [],
  });
}
