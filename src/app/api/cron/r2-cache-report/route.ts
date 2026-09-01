import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { runR2CacheReport } from "@/lib/ops/r2-cache-report";

export const maxDuration = 60;

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const report = await runR2CacheReport();
    return NextResponse.json(report);
  } catch (err) {
    const message = err instanceof Error ? err.message : "R2 cache report failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
