import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";

export type PublishQueueBatch = {
  batch_id: string;
  template: string;
  pending: number;
  published: number;
  paused: number;
  next_scheduled_for: string | null;
};

export type PublishQueueStats = {
  pending: number;
  processing: number;
  published_total: number;
  published_this_week: number;
  failed: number;
  paused: number;
  next_scheduled_for: string | null;
  batches: PublishQueueBatch[];
};

export type PublishedPageRow = {
  queue_id: string;
  page_id: string;
  page_slug: string;
  page_path: string;
  page_template: string;
  batch_id: string | null;
};

export async function getPublishQueueStats(): Promise<PublishQueueStats | null> {
  if (!isSupabaseServiceConfigured()) return null;

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase.rpc("pseo_publish_queue_stats");
    if (error || !data) return null;
    return data as PublishQueueStats;
  } catch {
    return null;
  }
}

export async function publishDueBatch(
  limit: number,
  workerId: string,
  excludedTemplates: string[] = [],
): Promise<PublishedPageRow[]> {
  if (!isSupabaseServiceConfigured()) return [];

  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("pseo_publish_due_batch", {
    p_limit: limit,
    p_worker_id: workerId,
    p_excluded_templates: excludedTemplates,
  });

  if (error) throw new Error(error.message);
  return (data ?? []) as PublishedPageRow[];
}

export async function recoverStalePublishLocks(): Promise<number> {
  if (!isSupabaseServiceConfigured()) return 0;

  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("pseo_recover_stale_publish_locks");
  if (error) return 0;
  return (data as number) ?? 0;
}
