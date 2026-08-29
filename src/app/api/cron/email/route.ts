import { NextResponse } from "next/server";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { sendEmail } from "@/lib/email/send";
import {
  getFollowupCandidates,
  getVelocityCandidates,
} from "@/lib/email/velocity";
import { grantEscrowedReferrals } from "@/lib/referral";
import { isCronAuthorized } from "@/lib/cron/auth";

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ ok: true, skipped: "no_db" });
  }

  const supabase = createServiceClient();
  let sent = 0;
  let velocitySent = 0;
  let followupSent = 0;

  for (const candidate of await getVelocityCandidates(50)) {
    const result = await sendEmail({
      userId: candidate.userId,
      template: "expansion-velocity",
      skipDedup: true,
      data: {
        thisWeekCalls: candidate.thisWeekCalls,
        lastWeekCalls: candidate.lastWeekCalls,
        wowPct: candidate.wowPct,
        topOperation: candidate.topOperation,
        triggerReason: candidate.triggerReason,
      },
    });
    if (result.sent) {
      sent++;
      velocitySent++;
    }
  }

  for (const candidate of await getFollowupCandidates(50)) {
    const result = await sendEmail({
      userId: candidate.userId,
      template: "expansion-velocity-followup",
      data: {
        topOperation: candidate.topOperation,
        thisWeekCalls: candidate.thisWeekCalls,
        lastWeekCalls: candidate.lastWeekCalls,
        wowPct: candidate.wowPct,
        triggerReason: candidate.triggerReason,
      },
    });
    if (result.sent) {
      sent++;
      followupSent++;
    }
  }

  const { data: nudgeCandidates } = await supabase
    .from("profiles")
    .select("id")
    .neq("trust_status", "blocked")
    .lte("created_at", new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .limit(200);

  for (const profile of nudgeCandidates ?? []) {
    const { count: usageCount } = await supabase
      .from("usage_events")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id);
    if ((usageCount ?? 0) > 0) continue;

    const result = await sendEmail({
      userId: profile.id,
      template: "activation-nudge",
    });
    if (result.sent) sent++;
  }

  const { data: inspirationCandidates } = await supabase
    .from("profiles")
    .select("id")
    .lte("created_at", new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString())
    .limit(200);

  for (const profile of inspirationCandidates ?? []) {
    const { count: usageCount } = await supabase
      .from("usage_events")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id);
    if ((usageCount ?? 0) >= 2) continue;

    const result = await sendEmail({
      userId: profile.id,
      template: "use-case-inspiration",
    });
    if (result.sent) sent++;
  }

  const inactive14 = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const { data: winback14 } = await supabase
    .from("profiles")
    .select("id")
    .lt("last_active_at", inactive14)
    .limit(100);

  for (const profile of winback14 ?? []) {
    const result = await sendEmail({
      userId: profile.id,
      template: "winback-miss-you",
    });
    if (result.sent) sent++;
  }

  const inactive30 = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data: winback30 } = await supabase
    .from("profiles")
    .select("id")
    .lt("last_active_at", inactive30)
    .limit(100);

  for (const profile of winback30 ?? []) {
    const result = await sendEmail({
      userId: profile.id,
      template: "winback-key-active",
    });
    if (result.sent) sent++;
  }

  const downgradedCutoff = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const { data: downgraded } = await supabase
    .from("profiles")
    .select("id")
    .not("downgraded_at", "is", null)
    .lte("downgraded_at", downgradedCutoff)
    .limit(100);

  for (const profile of downgraded ?? []) {
    const result = await sendEmail({
      userId: profile.id,
      template: "winback-pro-features",
    });
    if (result.sent) sent++;
  }

  const churnedCutoff = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const { data: churned } = await supabase
    .from("profiles")
    .select("id")
    .not("churned_at", "is", null)
    .lte("churned_at", churnedCutoff)
    .limit(100);

  for (const profile of churned ?? []) {
    const result = await sendEmail({
      userId: profile.id,
      template: "winback-50-off",
    });
    if (result.sent) sent++;
  }

  const referralsGranted = await grantEscrowedReferrals();

  return NextResponse.json({
    ok: true,
    sent,
    velocitySent,
    followupSent,
    referralsGranted,
  });
}
