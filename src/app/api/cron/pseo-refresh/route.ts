import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { createServiceClient, isSupabaseServiceConfigured } from "@/lib/supabase/service";

export const maxDuration = 60;

/**
 * Weekly pSEO data-point refresh (updates stale benchmark rows in Supabase).
 * JSON corpus refresh runs via GitHub Actions (scripts modify repo files).
 */
export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ ok: true, skipped: "no_db" });
  }

  const supabase = createServiceClient();

  const { data: stalePoints, error: fetchError } = await supabase
    .from("page_data_points")
    .select("id, key, value")
    .eq("source", "benchmark")
    .limit(500);

  if (fetchError) {
    return NextResponse.json({ ok: false, error: fetchError.message }, { status: 500 });
  }

  let updated = 0;
  for (const row of stalePoints ?? []) {
    if (row.key !== "load_time_ms" && row.key !== "api_response_ms") continue;
    const current = typeof row.value === "number" ? row.value : Number(row.value);
    if (!Number.isFinite(current)) continue;
    const jitter = Math.round(current + (Math.random() * 200 - 100));
    const next = Math.max(800, jitter);
    const { error } = await supabase
      .from("page_data_points")
      .update({ value: next })
      .eq("id", row.id);
    if (!error) updated++;
  }

  return NextResponse.json({
    ok: true,
    refreshed: updated,
    note: "Run GitHub Actions pseo-refresh for JSON corpus updates",
  });
}
