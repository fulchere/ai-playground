import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import { getTierById } from "@/lib/pricing";
import { isStripeConfigured } from "@/lib/stripe/client";
import { TRUST_BLOCK_LABELS, type TrustBlockReason } from "@/lib/trust/signup-trust";

export async function GET() {
  const session = await requireSessionUser();
  if ("error" in session) return session.error;

  const { supabase, user } = session;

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
    email: user.email ?? null,
    createdAt: profile.created_at ?? user.created_at ?? null,
    tier: profile.subscription_tier,
    tierName: tier.name,
    creditsUsed,
    includedCredits: included,
    usagePercent,
    alert,
    trustStatus: profile.trust_status ?? "trusted",
    trustBlockReason:
      profile.trust_status === "blocked" && profile.trust_block_reason
        ? TRUST_BLOCK_LABELS[profile.trust_block_reason as TrustBlockReason] ??
          profile.trust_block_reason
        : null,
    subscriptionStatus: profile.subscription_status,
    hasBillingAccount: Boolean(profile.stripe_customer_id),
    stripeConfigured: isStripeConfigured(),
    recentUsage: recentUsage ?? [],
  });
}
