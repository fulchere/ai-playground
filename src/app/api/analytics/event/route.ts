import { NextResponse } from "next/server";
import { getSql, isDatabaseConfigured } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";

const MAX_NAME_LEN = 64;
const MAX_BODY_BYTES = 4096;

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return new NextResponse(null, { status: 204 });
  }

  const { allowed } = await checkIpRateLimit(
    "analytics-event",
    getClientIp(request),
    120,
    60,
  );
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: { name?: unknown; properties?: unknown };
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return new NextResponse(null, { status: 204 });
    body = JSON.parse(text) as { name?: unknown; properties?: unknown };
  } catch {
    return new NextResponse(null, { status: 204 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name || name.length > MAX_NAME_LEN) {
    return new NextResponse(null, { status: 204 });
  }
  const properties =
    body.properties && typeof body.properties === "object" && !Array.isArray(body.properties)
      ? (body.properties as Record<string, unknown>)
      : {};

  const user = await getCurrentUser().catch(() => null);
  try {
    const sql = getSql();
    await sql`
      insert into app_events (name, properties, user_id)
      values (${name}, ${sql.json(properties as never)}, ${user?.id ?? null})
    `;
  } catch {
    // Best-effort analytics.
  }
  return new NextResponse(null, { status: 204 });
}
