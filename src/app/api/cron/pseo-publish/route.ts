import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { runPublishWorker } from "@/lib/pseo/publish-worker";

export const maxDuration = 60;

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runPublishWorker({ workerId: "vercel-cron" });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Publish cron failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
