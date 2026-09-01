import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { runShotSeedWorker } from "@/lib/pseo/shot-seed-worker";

export const maxDuration = 300;

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runShotSeedWorker({ workerId: "vercel-cron" });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Shot seed cron failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
