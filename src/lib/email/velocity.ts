import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export type VelocityCandidate = {
  userId: string;
  email: string;
  thisWeekCalls: number;
  lastWeekCalls: number;
  wowPct: number | null;
  topOperation: string | null;
  triggerReason: "instant_surge" | "sustained_surge";
};

type VelocityRow = {
  user_id: string;
  email: string;
  this_week_calls: number;
  last_week_calls: number;
  wow_pct: number | null;
  top_operation: string | null;
  trigger_reason: string;
};

function mapRow(row: VelocityRow): VelocityCandidate {
  return {
    userId: row.user_id,
    email: row.email,
    thisWeekCalls: Number(row.this_week_calls),
    lastWeekCalls: Number(row.last_week_calls),
    wowPct: row.wow_pct != null ? Number(row.wow_pct) : null,
    topOperation: row.top_operation,
    triggerReason: row.trigger_reason as VelocityCandidate["triggerReason"],
  };
}

export async function getVelocityCandidates(
  limit = 100,
): Promise<VelocityCandidate[]> {
  if (!isSupabaseServiceConfigured()) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("growth_velocity_candidates", {
    p_limit: limit,
  });

  if (error || !data) return [];
  return (data as VelocityRow[]).map(mapRow);
}

export async function getFollowupCandidates(
  limit = 100,
): Promise<VelocityCandidate[]> {
  if (!isSupabaseServiceConfigured()) return [];

  const supabase = createServiceClient();
  const threeDaysAgo = new Date(
    Date.now() - 3 * 24 * 60 * 60 * 1000,
  ).toISOString();
  const fourteenDaysAgo = new Date(
    Date.now() - 14 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data: initialSends } = await supabase
    .from("email_sends")
    .select("user_id, metadata")
    .eq("template", "expansion-velocity")
    .is("skip_reason", null)
    .lte("sent_at", threeDaysAgo)
    .gte("sent_at", fourteenDaysAgo)
    .limit(limit * 3);

  if (!initialSends?.length) return [];

  const candidates: VelocityCandidate[] = [];

  for (const send of initialSends) {
    if (candidates.length >= limit) break;

    const { data: followup } = await supabase
      .from("email_sends")
      .select("id")
      .eq("user_id", send.user_id)
      .eq("template", "expansion-velocity-followup")
      .limit(1)
      .maybeSingle();
    if (followup) continue;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, email, subscription_tier")
      .eq("id", send.user_id)
      .maybeSingle();

    if (!profile?.email || profile.subscription_tier !== "developer") continue;

    const meta = (send.metadata ?? {}) as Record<string, unknown>;

    candidates.push({
      userId: profile.id,
      email: profile.email,
      thisWeekCalls: Number(meta.thisWeekCalls ?? 0),
      lastWeekCalls: Number(meta.lastWeekCalls ?? 0),
      wowPct: meta.wowPct != null ? Number(meta.wowPct) : null,
      topOperation:
        typeof meta.topOperation === "string" ? meta.topOperation : null,
      triggerReason:
        (meta.triggerReason as VelocityCandidate["triggerReason"]) ??
        "instant_surge",
    });
  }

  return candidates;
}

export async function countVelocityCandidates(): Promise<number> {
  const rows = await getVelocityCandidates(1000);
  return rows.length;
}
