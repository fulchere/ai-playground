import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export type PublicStats = {
  totalCalls: number;
  activeDevs30d: number;
  badgeImpressions: number;
  byOperation: Record<string, number>;
  updatedAt: string;
};

export async function getPublicStats(): Promise<PublicStats> {
  const fallback: PublicStats = {
    totalCalls: 0,
    activeDevs30d: 0,
    badgeImpressions: 0,
    byOperation: {},
    updatedAt: "",
  };

  if (!isSupabaseServiceConfigured()) return fallback;

  const supabase = createServiceClient();
  const { data: row } = await supabase
    .from("public_stats")
    .select("*")
    .eq("id", 1)
    .single();

  if (row) {
    const thirtyDaysAgo = new Date(
      Date.now() - 30 * 24 * 60 * 60 * 1000,
    ).toISOString();
    const { data: activeUserRows } = await supabase
      .from("usage_events")
      .select("user_id")
      .gte("created_at", thirtyDaysAgo);
    const activeDevs = new Set(
      (activeUserRows ?? []).map((r) => r.user_id).filter(Boolean),
    ).size;

    return {
      totalCalls: Number(row.total_calls),
      activeDevs30d: activeDevs || Number(row.active_devs_30d),
      badgeImpressions: Number(row.badge_impressions),
      byOperation: (row.by_operation as Record<string, number>) ?? {},
      updatedAt: row.updated_at,
    };
  }

  return fallback;
}

export async function incrementBadgeImpressions(count = 1): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  const { data: row } = await supabase
    .from("public_stats")
    .select("badge_impressions")
    .eq("id", 1)
    .single();
  if (!row) return;
  await supabase
    .from("public_stats")
    .update({
      badge_impressions: Number(row.badge_impressions) + count,
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1);
}
