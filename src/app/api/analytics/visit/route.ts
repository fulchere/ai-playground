import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";
import {
  getRequestGeo,
  parseDeviceType,
  parseReferralCode,
  truncateUserAgent,
} from "@/lib/analytics/request-context";
import {
  VISITOR_COOKIE,
  isBotUserAgent,
  parseVisitorId,
  sanitizeReferrer,
  sanitizeVisitPath,
  visitorCookieOptions,
} from "@/lib/analytics/visits";

const REF_COOKIE = "fk_ref";

const DEDUPE_MS = 30_000;

function noContent(): NextResponse {
  return new NextResponse(null, { status: 204 });
}

export async function POST(request: Request) {
  if (isBotUserAgent(request.headers.get("user-agent"))) {
    return noContent();
  }

  if (!isSupabaseServiceConfigured()) {
    return noContent();
  }

  const ip = getClientIp(request);
  const { allowed } = await checkIpRateLimit("site-visit", ip, 60, 60);
  if (!allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  let body: { path?: unknown; referrer?: unknown } = {};
  try {
    body = (await request.json()) as { path?: unknown; referrer?: unknown };
  } catch {
    return noContent();
  }

  const path =
    typeof body.path === "string" ? sanitizeVisitPath(body.path) : null;
  if (!path) return noContent();

  const origin = new URL(request.url).origin;
  const referrer =
    typeof body.referrer === "string"
      ? sanitizeReferrer(body.referrer, origin)
      : null;

  const cookieStore = await cookies();
  let visitorId = parseVisitorId(cookieStore.get(VISITOR_COOKIE)?.value);
  const setCookie = !visitorId;
  if (!visitorId) visitorId = crypto.randomUUID();

  const userAgent = request.headers.get("user-agent");
  const geo = getRequestGeo(request);
  const referralCode = parseReferralCode(cookieStore.get(REF_COOKIE)?.value);

  const service = createServiceClient();

  let userId: string | null = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    userId = data.user?.id ?? null;
  } catch {
    userId = null;
  }

  const since = new Date(Date.now() - DEDUPE_MS).toISOString();
  const { data: recent } = await service
    .from("site_visits")
    .select("id")
    .eq("visitor_id", visitorId)
    .eq("path", path)
    .gte("created_at", since)
    .limit(1)
    .maybeSingle();

  if (!recent) {
    const { error } = await service.from("site_visits").insert({
      visitor_id: visitorId,
      user_id: userId,
      path,
      referrer,
      client_ip: ip === "unknown" ? null : ip,
      user_agent: truncateUserAgent(userAgent),
      device_type: parseDeviceType(userAgent),
      country: geo.country,
      region: geo.region,
      city: geo.city,
      referral_code: referralCode,
    });
    if (error) {
      console.error("[analytics/visit]", error.message);
    } else if (userId) {
      const { error: profileError } = await service
        .from("profiles")
        .update({ visitor_id: visitorId })
        .eq("id", userId)
        .is("visitor_id", null);
      if (profileError) {
        console.error("[analytics/visit] profile", profileError.message);
      }
    }
  }

  const response = noContent();
  if (setCookie) {
    response.cookies.set(VISITOR_COOKIE, visitorId, visitorCookieOptions());
  }
  return response;
}
