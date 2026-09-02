import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { isSupabaseServiceConfigured } from "@/lib/supabase/service";

export const maxDuration = 60;

/**
 * Weekly pSEO data-point refresh — paused until P3-E benchmark CI provides real measurements.
 * JSON corpus refresh runs via GitHub Actions (scripts modify repo files).
 */
export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ ok: true, skipped: "no_db" });
  }

  return NextResponse.json({
    ok: true,
    skipped: "awaiting_ci_benchmarks",
    refreshed: 0,
    note: "Benchmark jitter disabled — wire real CI data in P3-E before resuming DB refresh",
  });
}
