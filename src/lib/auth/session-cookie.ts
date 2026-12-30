import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "fk-session";
// 30 days. Public multi-tenant product: long-lived but revocable by
// clearing the cookie; sessions are stateless HMAC, no server-side store.
export const SESSION_SEC = 30 * 24 * 60 * 60;

function signingKey() {
  return process.env.SESSION_SECRET?.trim() || null;
}

function sign(payload: string, key: string) {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function cookieSecureFromProto(proto: string | null | undefined) {
  return (proto ?? "").split(",")[0]?.trim() === "https";
}

export function isSessionConfigured(): boolean {
  return Boolean(process.env.SESSION_SECRET?.trim());
}

/**
 * Build a signed session cookie for `userId`. Returns null when
 * SESSION_SECRET is unset (auth unconfigured). `secure` follows the
 * visitor scheme: public traffic arrives over https via Cloudflare/Caddy,
 * Studio preview traffic is http on loopback/Tailscale.
 */
export function sessionCookie(userId: string, proto?: string | null) {
  const key = signingKey();
  if (!key) return null;
  const exp = Math.floor(Date.now() / 1000) + SESSION_SEC;
  const payload = `${userId}.${exp}`;
  return {
    name: SESSION_COOKIE,
    value: `${payload}.${sign(payload, key)}`,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: cookieSecureFromProto(proto),
      path: "/",
      maxAge: SESSION_SEC,
    },
  };
}

export function readSessionValue(value: string | undefined) {
  const key = signingKey();
  if (!key || !value) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [userId, expRaw, signature] = parts;
  const exp = Number(expRaw);
  if (!userId || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null;
  }
  if (!safeEqual(signature, sign(`${userId}.${expRaw}`, key))) {
    return null;
  }
  return { userId };
}
