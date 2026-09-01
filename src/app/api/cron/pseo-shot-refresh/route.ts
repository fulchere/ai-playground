import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";

export const maxDuration = 120;

/** Monthly stale capture refresh (T4). */
export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  }

  const days = Number(new URL(request.url).searchParams.get("days") ?? "90");
  const supabase = createServiceClient();
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const { data: stale, error } = await supabase
    .from("shot_assets")
    .select("slug, source_url")
    .lt("captured_at", cutoff);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  let enqueued = 0;
  for (const row of stale ?? []) {
    const { error: enqErr } = await supabase.rpc("pseo_shot_seed_enqueue", {
      p_slug: row.slug,
      p_target_url: row.source_url,
      p_priority_score: 200,
      p_tier: "T4",
    });
    if (!enqErr) enqueued++;
  }

  return NextResponse.json({
    ok: true,
    stale: stale?.length ?? 0,
    enqueued,
    days,
  });
}
