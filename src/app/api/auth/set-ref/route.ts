import { NextResponse } from "next/server";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";

const REF_COOKIE = "fk_ref";
const REF_MAX_AGE = 30 * 24 * 60 * 60;

/** Set referral cookie from ?ref= (used by /signup?ref= links). */
export async function GET(request: Request) {
  const ip = getClientIp(request);
  const { allowed } = await checkIpRateLimit("ref-cookie", ip, 20, 60 * 60);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const ref = new URL(request.url).searchParams.get("ref")?.trim();
  const response = NextResponse.json({ ok: true, set: Boolean(ref) });
  if (ref) {
    response.cookies.set(REF_COOKIE, ref, {
      httpOnly: true,
      maxAge: REF_MAX_AGE,
      path: "/",
      sameSite: "lax",
    });
  }
  return response;
}
