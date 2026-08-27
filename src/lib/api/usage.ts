import type { OperationType } from "@/lib/pricing";
import { creditsForOperation } from "@/lib/stripe/meters";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { isStripeConfigured } from "@/lib/stripe/client";
import { reportMeterUsage } from "@/lib/stripe/meters";
import { getTierById } from "@/lib/pricing";
import type { ApiAuthContext } from "@/lib/api/auth";
import {
  alertKeyFromPercent,
  dispatchUsageAlert,
  type UsageThreshold,
} from "@/lib/alerts/usage-alerts";
import { sendEmail } from "@/lib/email/send";
import {
  applyReferralSignupBonus,
  handleReferralActivation,
} from "@/lib/referral";

export async function recordUsage(
  auth: ApiAuthContext,
  operation: OperationType,
  quantity = 1,
  idempotencyKey?: string,
): Promise<{
  ok: boolean;
  error?: string;
  usagePercent?: number;
  alert?: string | null;
}> {
  if (!isSupabaseServiceConfigured()) {
    return { ok: true };
  }

  const credits = creditsForOperation(operation, quantity);
  const tier = getTierById(auth.tierId);
  const newUsage = auth.creditsUsed + credits;

  if (tier.monthlyPrice === 0 && newUsage > auth.includedCredits) {
    return { ok: false, error: "QUOTA_EXCEEDED", usagePercent: 100 };
  }

  const supabase = createServiceClient();

  const { data: trustRow } = await supabase
    .from("profiles")
    .select("trust_status")
    .eq("id", auth.userId)
    .single();

  if (trustRow?.trust_status === "blocked") {
    return { ok: false, error: "ACCOUNT_BLOCKED", usagePercent: 100 };
  }

  const { data: profileRow } = await supabase
    .from("profiles")
    .select(
      "spending_cap_enabled, period_start, credits_used_this_period, included_credits",
    )
    .eq("id", auth.userId)
    .single();

  if (
    profileRow?.spending_cap_enabled &&
    tier.monthlyPrice > 0 &&
    !tier.overagePerCredit &&
    newUsage > auth.includedCredits
  ) {
    return { ok: false, error: "QUOTA_EXCEEDED", usagePercent: 100 };
  }

  if (idempotencyKey) {
    const { data: existing } = await supabase
      .from("usage_events")
      .select("id")
      .eq("idempotency_key", idempotencyKey)
      .single();
    if (existing) {
      const pct = Math.round((auth.creditsUsed / auth.includedCredits) * 100);
      return { ok: true, usagePercent: pct, alert: alertKeyFromPercent(pct) };
    }
  }

  const { count: priorCount } = await supabase
    .from("usage_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", auth.userId);

  const { error: insertError } = await supabase.from("usage_events").insert({
    user_id: auth.userId,
    api_key_id: auth.apiKeyId,
    operation,
    credits,
    idempotency_key: idempotencyKey ?? null,
  });

  if (insertError) {
    return { ok: false, error: insertError.message };
  }

  await supabase
    .from("profiles")
    .update({
      credits_used_this_period: newUsage,
      last_active_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", auth.userId);

  if (isStripeConfigured() && auth.stripeCustomerId && tier.monthlyPrice > 0) {
    await reportMeterUsage({
      stripeCustomerId: auth.stripeCustomerId,
      operation,
      quantity,
      idempotencyKey,
    });
  }

  const usagePercent = Math.round((newUsage / auth.includedCredits) * 100);
  const periodStart = profileRow?.period_start ?? null;

  const thresholds: UsageThreshold[] = [50, 75, 90, 100];
  for (const t of thresholds) {
    if (usagePercent >= t) {
      await dispatchUsageAlert(auth.userId, t, usagePercent, periodStart);
    }
  }

  if ((priorCount ?? 0) === 0) {
    await sendEmail({ userId: auth.userId, template: "milestone" });
    await handleReferralActivation(auth.userId);
  }

  return {
    ok: true,
    usagePercent,
    alert: alertKeyFromPercent(usagePercent),
  };
}
