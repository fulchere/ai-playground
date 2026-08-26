import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { sendEmail } from "@/lib/email/send";

export type UsageThreshold = 50 | 75 | 90 | 100;

export async function alreadySentAlert(
  userId: string,
  threshold: UsageThreshold,
  channel: "email" | "in_app",
  periodStart: string | null,
): Promise<boolean> {
  if (!isSupabaseServiceConfigured()) return false;
  const supabase = createServiceClient();
  let query = supabase
    .from("usage_alert_log")
    .select("id")
    .eq("user_id", userId)
    .eq("threshold", threshold)
    .eq("channel", channel);

  if (periodStart) {
    query = query.eq("period_start", periodStart);
  } else {
    query = query.is("period_start", null);
  }

  const { data } = await query.maybeSingle();
  return Boolean(data);
}

export async function logUsageAlert(
  userId: string,
  threshold: UsageThreshold,
  channel: "email" | "in_app",
  periodStart: string | null,
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.from("usage_alert_log").insert({
    user_id: userId,
    threshold,
    channel,
    period_start: periodStart,
  });
}

export async function dispatchUsageAlert(
  userId: string,
  threshold: UsageThreshold,
  usagePercent: number,
  periodStart: string | null,
): Promise<void> {
  if (threshold === 50) {
    if (!(await alreadySentAlert(userId, 50, "in_app", periodStart))) {
      await logUsageAlert(userId, 50, "in_app", periodStart);
    }
    return;
  }

  const emailTemplate =
    threshold === 75
      ? "usage-75"
      : threshold === 90
        ? "usage-90"
        : "usage-100";

  if (!(await alreadySentAlert(userId, threshold, "in_app", periodStart))) {
    await logUsageAlert(userId, threshold, "in_app", periodStart);
  }

  if (
    threshold >= 75 &&
    !(await alreadySentAlert(userId, threshold, "email", periodStart))
  ) {
    await logUsageAlert(userId, threshold, "email", periodStart);
    await sendEmail({
      userId,
      template: emailTemplate,
      data: { usagePercent },
      skipDedup: true,
    });
  }
}

export async function clearUsageAlertsForUser(userId: string): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.from("usage_alert_log").delete().eq("user_id", userId);
}

export function alertKeyFromPercent(pct: number): string | null {
  if (pct >= 100) return "limit_reached";
  if (pct >= 90) return "90_percent";
  if (pct >= 75) return "75_percent";
  if (pct >= 50) return "50_percent";
  return null;
}
