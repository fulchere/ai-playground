import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { sendEmail } from "@/lib/email/send";

export type BalanceThreshold = 500 | 200 | 50 | 0;

const BALANCE_ALERT_SCOPE = "balance-lifetime";

export async function alreadySentAlert(
  userId: string,
  threshold: BalanceThreshold,
  channel: "email" | "in_app",
): Promise<boolean> {
  if (!isSupabaseServiceConfigured()) return false;
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("usage_alert_log")
    .select("id")
    .eq("user_id", userId)
    .eq("threshold", threshold)
    .eq("channel", channel)
    .eq("period_start", BALANCE_ALERT_SCOPE)
    .maybeSingle();
  return Boolean(data);
}

export async function logUsageAlert(
  userId: string,
  threshold: BalanceThreshold,
  channel: "email" | "in_app",
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.from("usage_alert_log").insert({
    user_id: userId,
    threshold,
    channel,
    period_start: BALANCE_ALERT_SCOPE,
  });
}

export async function dispatchBalanceAlert(
  userId: string,
  threshold: BalanceThreshold,
  creditsRemaining: number,
): Promise<void> {
  if (threshold === 500) {
    if (!(await alreadySentAlert(userId, 500, "in_app"))) {
      await logUsageAlert(userId, 500, "in_app");
    }
    return;
  }

  const emailTemplate =
    threshold === 200
      ? "usage-75"
      : threshold === 50
        ? "usage-90"
        : "usage-100";

  if (!(await alreadySentAlert(userId, threshold, "in_app"))) {
    await logUsageAlert(userId, threshold, "in_app");
  }

  if (
    threshold <= 200 &&
    !(await alreadySentAlert(userId, threshold, "email"))
  ) {
    await logUsageAlert(userId, threshold, "email");
    await sendEmail({
      userId,
      template: emailTemplate,
      data: { creditsRemaining },
      skipDedup: true,
    });
  }
}

export async function clearUsageAlertsForUser(userId: string): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.from("usage_alert_log").delete().eq("user_id", userId);
}

export function alertKeyFromBalance(remaining: number): string | null {
  if (remaining <= 0) return "limit_reached";
  if (remaining <= 50) return "low_balance";
  if (remaining <= 200) return "200_remaining";
  if (remaining <= 500) return "500_remaining";
  return null;
}

/** @deprecated use alertKeyFromBalance */
export function alertKeyFromPercent(_pct: number): string | null {
  return null;
}

/** @deprecated use dispatchBalanceAlert */
export async function dispatchUsageAlert(): Promise<void> {
  return;
}

export type UsageThreshold = 50 | 75 | 90 | 100;
