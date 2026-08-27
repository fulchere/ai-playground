import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

type SummaryRow = {
  signups: number;
  unique_active: number;
  unique_operations: number;
  avg_signups_per_day: number;
  period_days: number;
};

type SignupRow = {
  signup_date: string;
  signup_count: number;
};

type OperationRow = {
  operation_name: string;
  operation_count: number;
};

type HeatmapRow = {
  day_of_week: number;
  hour: number;
  event_count: number;
};

/** Parse days query: 1–365, or 0 for all time. Default 30. */
function parseGrowthDays(searchParams: URLSearchParams): number {
  const raw = searchParams.get("days");
  if (raw === null || raw === "") return 30;
  const n = Number.parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 0) return 30;
  if (n === 0) return 0;
  return Math.min(365, Math.max(1, n));
}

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
  const limitRaw = Number.parseInt(searchParams.get("limit") ?? "15", 10);
  const limit = Number.isFinite(limitRaw)
    ? Math.min(50, Math.max(1, limitRaw))
    : 15;

  const service = createServiceClient();

  const [summaryRes, signupsRes, operationsRes, activityRes] =
    await Promise.all([
      service.rpc("growth_user_summary", { p_days: days }),
      service.rpc("growth_signups_over_time", { p_days: days }),
      service.rpc("growth_top_operations", {
        p_days: days,
        p_limit: limit,
      }),
      service.rpc("growth_usage_heatmap", { p_days: days }),
    ]);

  if (
    summaryRes.error ||
    signupsRes.error ||
    operationsRes.error ||
    activityRes.error
  ) {
    console.error("[admin/growth]", {
      summary: summaryRes.error?.message,
      signups: signupsRes.error?.message,
      operations: operationsRes.error?.message,
      activity: activityRes.error?.message,
    });
    return NextResponse.json(
      { error: "Failed to load growth metrics" },
      { status: 500 },
    );
  }

  const summaryRow = Array.isArray(summaryRes.data)
    ? (summaryRes.data[0] as SummaryRow | undefined)
    : null;

  const signupRows = (signupsRes.data ?? []) as SignupRow[];
  const operationRows = (operationsRes.data ?? []) as OperationRow[];
  const activityRows = (activityRes.data ?? []) as HeatmapRow[];

  return NextResponse.json({
    summary: summaryRow
      ? {
          signups: Number(summaryRow.signups),
          uniqueActive: Number(summaryRow.unique_active),
          uniqueOperations: Number(summaryRow.unique_operations),
          avgSignupsPerDay: Number(summaryRow.avg_signups_per_day),
          periodDays: Number(summaryRow.period_days),
        }
      : {
          signups: 0,
          uniqueActive: 0,
          uniqueOperations: 0,
          avgSignupsPerDay: 0,
          periodDays: days,
        },
    signups: signupRows.map((r) => ({
      date: String(r.signup_date).slice(0, 10),
      count: Number(r.signup_count),
    })),
    operations: operationRows.map((r) => ({
      name: r.operation_name,
      count: Number(r.operation_count),
    })),
    activity: activityRows.map((r) => ({
      day_of_week: Number(r.day_of_week),
      hour: Number(r.hour),
      count: Number(r.event_count),
    })),
  });
}
