import type { OperationType } from "@/lib/pricing";
import { creditsForOperation } from "@/lib/billing/credits";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import type { ApiAuthContext } from "@/lib/api/auth";
import {
  alertKeyFromBalance,
  dispatchBalanceAlert,
  type BalanceThreshold,
} from "@/lib/alerts/usage-alerts";
import { sendEmail } from "@/lib/email/send";
import { handleReferralActivation } from "@/lib/referral";
import { maybeTriggerAutoRefill } from "@/lib/stripe/auto-refill";

export async function recordUsage(
  auth: ApiAuthContext,
  operation: OperationType,
  quantity = 1,
  idempotencyKey?: string,
  clientOrigin?: string | null,
): Promise<{
  ok: boolean;
  error?: string;
  creditsRemaining?: number;
  alert?: string | null;
}> {
  if (!isSupabaseServiceConfigured()) {
    return { ok: true };
  }

  const credits = creditsForOperation(operation, quantity);
  const supabase = createServiceClient();

  const { count: priorCount } = await supabase
    .from("usage_events")
    .select("id", { count: "exact", head: true })
    .eq("user_id", auth.userId);

  const { data, error } = await supabase.rpc("deduct_credits", {
    p_user_id: auth.userId,
    p_credits: credits,
    p_operation: operation,
    p_api_key_id: auth.apiKeyId,
    p_idempotency_key: idempotencyKey ?? null,
    p_client_origin: clientOrigin ?? null,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const result = data as {
    ok: boolean;
    error?: string;
    credit_balance?: number;
    free_credits_remaining?: number;
    account_type?: string;
    deduplicated?: boolean;
  };

  if (!result.ok) {
    return { ok: false, error: result.error ?? "QUOTA_EXCEEDED" };
  }

  const creditsRemaining =
    Number(result.free_credits_remaining ?? 0) +
    Number(result.credit_balance ?? 0);

  if (!result.deduplicated) {
    const thresholds: BalanceThreshold[] = [500, 200, 50, 0];
    for (const t of thresholds) {
      if (creditsRemaining <= t) {
        await dispatchBalanceAlert(auth.userId, t, creditsRemaining);
      }
    }

    if (
      auth.autoRefillEnabled &&
      Number(result.credit_balance ?? 0) < 500 &&
      auth.accountType === "paid"
    ) {
      void maybeTriggerAutoRefill(auth.userId);
    }

    if ((priorCount ?? 0) === 0) {
      await sendEmail({ userId: auth.userId, template: "milestone" });
      await handleReferralActivation(auth.userId);
    }
  }

  return {
    ok: true,
    creditsRemaining,
    alert: alertKeyFromBalance(creditsRemaining),
  };
}
