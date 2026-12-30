import { NextResponse } from "next/server";
import { createServiceClient, isDbConfigured } from "@/lib/db/service";
import { getSql } from "@/lib/db";
import { hashMagicToken } from "@/app/api/auth/magic-link/route";
import { upsertEmailUser } from "@/lib/auth/users";
import { completeSignIn } from "@/lib/auth/complete-signin";
import { sessionCookie } from "@/lib/auth/session-cookie";
import { NEW_KEY_FLASH_COOKIE } from "@/lib/api-keys/constants";
import { safeInternalPath } from "@/lib/auth/safe-internal-path";
import { getRequestOrigin } from "@/lib/auth/github";

/**
 * Magic-link landing. GitHub OAuth uses /api/auth/github/callback instead.
 * The token is hashed at rest, single-use, and expires after 30 minutes.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  const next = safeInternalPath(searchParams.get("next"));

  if (!isDbConfigured() || !process.env.SESSION_SECRET?.trim()) {
    return NextResponse.redirect(new URL("/login?error=config", request.url));
  }
  if (!token) {
    return NextResponse.redirect(new URL("/login?error=invalid_link", request.url));
  }

  const sql = getSql();
  const rows = await sql<
    { email: string; intent: string; next_path: string | null; expires_at: Date; used_at: Date | null }[]
  >`
    select email, intent, next_path, expires_at, used_at
    from magic_link_tokens
    where token_hash = ${hashMagicToken(token)}
    limit 1
  `;
  const row = rows[0];
  if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) {
    return NextResponse.redirect(new URL("/login?error=expired", request.url));
  }

  await sql`
    update magic_link_tokens set used_at = now() where token_hash = ${hashMagicToken(token)}
  `;

  const service = createServiceClient();
  const userId = await upsertEmailUser({ service, email: row.email });

  const result = await completeSignIn({
    service,
    userId,
    email: row.email,
    provider: "email",
    emailVerified: true,
    request,
  });

  const destination = new URL(next, getRequestOrigin(request));
  if (result.isNewUser && result.newApiKey) {
    destination.searchParams.set("welcome", "1");
  }

  const response = NextResponse.redirect(destination);
  const session = sessionCookie(userId, request.headers.get("x-forwarded-proto"));
  if (session) {
    response.cookies.set(session.name, session.value, session.options);
  }
  if (result.newApiKey) {
    response.cookies.set(NEW_KEY_FLASH_COOKIE, result.newApiKey, {
      httpOnly: true,
      secure: request.headers.get("x-forwarded-proto") === "https",
      maxAge: 300,
      path: "/",
      sameSite: "lax",
    });
  }
  response.cookies.delete("fk_ref");
  return response;
}
