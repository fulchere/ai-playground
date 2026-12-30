import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { isDbConfigured } from "@/lib/db/service";
import { getSql } from "@/lib/db";
import { safeInternalPath } from "@/lib/auth/safe-internal-path";
import { isDisposableEmailDomain } from "@/lib/trust/disposable-domains";
import { checkIpRateLimit, getClientIp } from "@/lib/rate-limit/redis";
import { sendMagicLinkEmail } from "@/lib/email/magic-link";
import { getRequestOrigin } from "@/lib/auth/github";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAGIC_LINK_TTL_SEC = 30 * 60;

export function hashMagicToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export async function POST(request: Request) {
  if (!isDbConfigured()) {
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

  const sql = getSql();
  const existing = await sql<{ id: string }[]>`
    select id from users where lower(email) = lower(${email}) limit 1
  `;

  // Anti-enumeration: login for an unknown address looks identical to success.
  if (intent === "login" && existing.length === 0) {
    return NextResponse.json({ ok: true });
  }

  const rawToken = randomBytes(32).toString("base64url");
  await sql`
    insert into magic_link_tokens (token_hash, email, intent, next_path, expires_at)
    values (
      ${hashMagicToken(rawToken)},
      ${email},
      ${intent},
      ${nextPath},
      now() + make_interval(secs => ${MAGIC_LINK_TTL_SEC})
    )
  `;

  const origin = getRequestOrigin(request);
  const url = `${origin}/auth/callback?token=${encodeURIComponent(rawToken)}&next=${encodeURIComponent(nextPath)}`;
  const sent = await sendMagicLinkEmail({ to: email, url });
  if (!sent.sent) {
    return NextResponse.json({ error: "Failed to send link" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
