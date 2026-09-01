import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";

export type ShotSeedQueueStats = {
  pending: number;
  processing: number;
  completed: number;
  failed: number;
  assets_total: number;
  stale_assets_90d: number;
  next_scheduled_for: string | null;
};

export type ShotSeedBatchRow = {
  queue_id: string;
  slug: string;
  target_url: string;
  tier: string;
  attempts: number;
};

export type ShotAssetRow = {
  slug: string;
  display_url: string;
  thumb_url: string | null;
  lqip: string;
  content_hash: string;
  r2_prefix: string;
  source_url: string;
  captured_at: string;
};

export async function getShotSeedQueueStats(): Promise<ShotSeedQueueStats | null> {
  if (!isSupabaseServiceConfigured()) return null;
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("pseo_shot_seed_queue_stats");
  if (error || !data) return null;
  return data as ShotSeedQueueStats;
}

export async function claimShotSeedBatch(
  limit: number,
  workerId: string,
): Promise<ShotSeedBatchRow[]> {
  if (!isSupabaseServiceConfigured()) return [];
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("pseo_shot_seed_due_batch", {
    p_limit: limit,
    p_worker_id: workerId,
  });
  if (error) throw new Error(error.message);
  return (data ?? []) as ShotSeedBatchRow[];
}

export async function tryShotSeedLock(): Promise<boolean> {
  if (!isSupabaseServiceConfigured()) return true;
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("pseo_shot_seed_try_lock");
  if (error) return false;
  return Boolean(data);
}

export async function releaseShotSeedLock(): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.rpc("pseo_shot_seed_release_lock");
}

export async function markShotSeedCompleted(
  queueId: string,
  contentHash: string,
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.rpc("pseo_shot_seed_mark_completed", {
    p_queue_id: queueId,
    p_content_hash: contentHash,
  });
}

export async function markShotSeedFailed(
  queueId: string,
  error: string,
  permanent = false,
): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  await supabase.rpc("pseo_shot_seed_mark_failed", {
    p_queue_id: queueId,
    p_error: error,
    p_permanent: permanent,
  });
}

export async function enqueueShotSeed(opts: {
  slug: string;
  targetUrl: string;
  priorityScore?: number;
  tier?: string;
}): Promise<string | null> {
  if (!isSupabaseServiceConfigured()) return null;
  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("pseo_shot_seed_enqueue", {
    p_slug: opts.slug,
    p_target_url: opts.targetUrl,
    p_priority_score: opts.priorityScore ?? 0,
    p_tier: opts.tier ?? "T0",
  });
  if (error) throw new Error(error.message);
  return (data as string) ?? null;
}

export async function upsertShotAsset(row: {
  slug: string;
  displayUrl: string;
  thumbUrl?: string;
  lqip: string;
  contentHash: string;
  r2Prefix: string;
  sourceUrl: string;
}): Promise<void> {
  if (!isSupabaseServiceConfigured()) return;
  const supabase = createServiceClient();
  const { error } = await supabase.from("shot_assets").upsert({
    slug: row.slug,
    display_url: row.displayUrl,
    thumb_url: row.thumbUrl ?? null,
    lqip: row.lqip,
    content_hash: row.contentHash,
    r2_prefix: row.r2Prefix,
    source_url: row.sourceUrl,
    captured_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function getShotAssetFromDb(
  slug: string,
): Promise<ShotAssetRow | null> {
  if (!isSupabaseServiceConfigured()) return null;
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("shot_assets")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error || !data) return null;
  return data as ShotAssetRow;
}

export async function listShotAssets(): Promise<ShotAssetRow[]> {
  if (!isSupabaseServiceConfigured()) return [];
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("shot_assets")
    .select("*")
    .order("slug");
  if (error || !data) return [];
  return data as ShotAssetRow[];
}

export async function enqueueShotSeeds(
  items: Array<{
    slug: string;
    targetUrl: string;
    priorityScore?: number;
    tier?: string;
  }>,
): Promise<number> {
  let count = 0;
  for (const item of items) {
    await enqueueShotSeed(item);
    count++;
  }
  return count;
}
