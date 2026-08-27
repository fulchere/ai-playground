import { NextResponse } from "next/server";
import { requireSessionAdmin } from "@/lib/auth/session-api";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { fetchFraudLogs, fetchFraudSummary } from "@/lib/auth/admin-fraud";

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
  const status = searchParams.get("status") ?? "blocked";
  const reason = searchParams.get("reason") ?? undefined;
  const since = searchParams.get("since") ?? undefined;
  const q = searchParams.get("q") ?? undefined;
  const limit = Math.min(Number(searchParams.get("limit") ?? 50), 100);
  const offset = Number(searchParams.get("offset") ?? 0);

  try {
    const service = createServiceClient();
    const [summary, { logs, total }] = await Promise.all([
      fetchFraudSummary(service),
      fetchFraudLogs(service, { status, reason, since, q, limit, offset }),
    ]);
    return NextResponse.json({ summary, logs, total });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Fetch failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
