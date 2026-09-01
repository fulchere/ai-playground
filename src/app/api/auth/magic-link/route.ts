import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { safeInternalPath } from "@/lib/auth/safe-internal-path";
import { isDisposableEmailDomain } from "@/lib/trust/disposable-domains";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  if (forwardedHost) return `${forwardedProto}://${forwardedHost}`;
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Auth not configured" }, { status: 503 });
  }

  let body: { email?: unknown; intent?: unknown; next?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const intent = body.intent === "signup" ? "signup" : "login";
  const nextPath = safeInternalPath(
    typeof body.next === "string" ? body.next : null,
  );

  if (isDisposableEmailDomain(email)) {
    return NextResponse.json({ ok: true });
  }

  const ip = getClientIp(request);
  const ipLimit = await checkIpRateLimit("magic-link-ip", ip, 10, 3600);
  if (!ipLimit.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const emailLimit = await checkIpRateLimit("magic-link-email", email, 3, 3600);
  if (!emailLimit.allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const origin = getRequestOrigin(request);
  const emailRedirectTo = `${origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: intent === "signup",
      emailRedirectTo,
    },
  });

  if (error) {
    if (error.message?.toLowerCase().includes("rate limit")) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    if (intent === "login") {
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Failed to send link" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
