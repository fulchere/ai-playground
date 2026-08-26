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

export async function recordUsage(
  auth: ApiAuthContext,
  operation: OperationType,
  quantity = 1,
  idempotencyKey?: string,
): Promise<{ ok: boolean; error?: string; usagePercent?: number }> {
  if (!isSupabaseServiceConfigured()) {
    return { ok: true };
  }

  const credits = creditsForOperation(operation, quantity);
  const tier = getTierById(auth.tierId);
  const newUsage = auth.creditsUsed + credits;

  if (tier.monthlyPrice === 0 && newUsage > auth.includedCredits) {
    return { ok: false, error: "QUOTA_EXCEEDED" };
  }

  const supabase = createServiceClient();

  if (idempotencyKey) {
    const { data: existing } = await supabase
      .from("usage_events")
      .select("id")
      .eq("idempotency_key", idempotencyKey)
      .single();
    if (existing) {
      return { ok: true, usagePercent: Math.round((auth.creditsUsed / auth.includedCredits) * 100) };
    }
  }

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

  return {
    ok: true,
    usagePercent: Math.round((newUsage / auth.includedCredits) * 100),
  };
}
