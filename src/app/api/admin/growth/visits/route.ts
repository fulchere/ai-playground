import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import {
  buildRecentVisitsPayload,
} from "@/lib/admin/growth-table-mappers";
import {
  GROWTH_VISIT_PAGE_SIZE,
  parseGrowthDays,
  parseGrowthOffset,
} from "@/lib/admin/growth-params";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export async function GET(request: Request) {
  const session = await requireSessionAdmin();
  if ("error" in session) return session.error;

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(request.url);
  const days = parseGrowthDays(searchParams);
  const visitOffset = parseGrowthOffset(searchParams, "visitOffset");

  const service = createServiceClient();
  const [recentVisitsRes, recentVisitsCountRes] = await Promise.all([
    service.rpc("growth_recent_visits", {
      p_days: days,
      p_limit: GROWTH_VISIT_PAGE_SIZE,
      p_offset: visitOffset,
    }),
    service.rpc("growth_recent_visits_count", { p_days: days }),
  ]);

  if (recentVisitsRes.error || recentVisitsCountRes.error) {
    console.error("[admin/growth/visits]", {
      recentVisits: recentVisitsRes.error?.message,
      recentVisitsCount: recentVisitsCountRes.error?.message,
    });
    return NextResponse.json(
      { error: "Failed to load visit log" },
      { status: 500 },
    );
  }

  const recentVisitRows = recentVisitsRes.data ?? [];
  const recentVisitsTotal = Number(recentVisitsCountRes.data ?? 0);

  return NextResponse.json(
    buildRecentVisitsPayload(recentVisitRows, recentVisitsTotal, visitOffset),
  );
}
