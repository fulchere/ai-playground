import { NextResponse } from "next/server";
import { isCronAuthorized } from "@/lib/cron/auth";
import { purgeExpiredEvidencePacks } from "@/lib/evidence/expiry";

export const maxDuration = 300;

export async function GET(request: Request) {
  if (!isCronAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = await purgeExpiredEvidencePacks({ limit: 50 });
  return NextResponse.json({
    ok: result.errors.length === 0,
    purged: result.purged,
    errors: result.errors,
  });
}
