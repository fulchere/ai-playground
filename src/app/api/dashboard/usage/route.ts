import { NextResponse } from "next/server";
import { requireSessionUser } from "@/lib/auth/session-api";
import {
  ACCOUNT_ENTITLEMENTS,
  SIGNUP_CREDITS,
  getAvailableCredits,
  type AccountType,
} from "@/lib/pricing";
import { createServiceClient } from "@/lib/supabase/service";
import { isStripeConfigured } from "@/lib/stripe/client";
import { alertKeyFromBalance } from "@/lib/alerts/usage-alerts";

export async function GET() {
  const auth = await requireSessionUser();
  if ("error" in auth) return auth.error;

  const { data: profile } = await auth.supabase
    .from("profiles")
    .select(
      "email, created_at, account_type, credit_balance, free_credits_remaining, stripe_customer_id, auto_refill_enabled, trust_status, trust_block_reason, signup_attribution",
    )
    .eq("id", auth.user.id)
    .single();

  if (!profile) {
    return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  }

  const accountType = (profile.account_type ?? "free") as AccountType;
  const available = getAvailableCredits({
    credit_balance: Number(profile.credit_balance ?? 0),
    free_credits_remaining: Number(profile.free_credits_remaining ?? 0),
    account_type: accountType,
  });

  const included =
    accountType === "free"
      ? SIGNUP_CREDITS
      : Number(profile.credit_balance ?? 0) + Number(profile.free_credits_remaining ?? 0);

  const usagePercent =
    included > 0 ? Math.round(((included - available) / included) * 100) : 0;

  const { data: recentUsage } = await auth.supabase
    .from("usage_events")
    .select("operation, credits, created_at")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false })
    .limit(10);

  return NextResponse.json({
    email: profile.email,
    createdAt: profile.created_at,
    accountType,
    accountLabel: ACCOUNT_ENTITLEMENTS[accountType].label,
    creditBalance: Number(profile.credit_balance ?? 0),
    freeCreditsRemaining: Number(profile.free_credits_remaining ?? 0),
    creditsAvailable: available,
    creditsIncluded: included,
    usagePercent,
    alert: alertKeyFromBalance(available),
    trustStatus: profile.trust_status ?? "pending",
    trustBlockReason: profile.trust_block_reason,
    signupAttribution: profile.signup_attribution ?? null,
    hasBillingAccount: Boolean(profile.stripe_customer_id),
    autoRefillEnabled: Boolean(profile.auto_refill_enabled),
    stripeConfigured: isStripeConfigured(),
    recentUsage: recentUsage ?? [],
  });
}
