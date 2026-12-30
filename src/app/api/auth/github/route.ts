import { NextResponse } from "next/server";
import {
  GITHUB_STATE_COOKIE,
  GITHUB_VERIFIER_COOKIE,
  OAUTH_COOKIE_SEC,
  buildAuthorizeUrl,
  getRequestOrigin,
  newOAuthState,
  newPkceVerifier,
  pkceChallenge,
} from "@/lib/auth/github";
import { isGitHubConfigured } from "@/lib/auth/config";
import { safeInternalPath } from "@/lib/auth/safe-internal-path";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const next = safeInternalPath(searchParams.get("next"));

  if (!isGitHubConfigured()) {
    return NextResponse.redirect(
      new URL("/login?error=config", getRequestOrigin(request)),
    );
  }

  const origin = getRequestOrigin(request);
  const state = newOAuthState();
  const verifier = newPkceVerifier();
  const authorizeUrl = buildAuthorizeUrl({
    clientId: process.env.GITHUB_CLIENT_ID!.trim(),
    redirectUri: `${origin}/api/auth/github/callback`,
    state,
    challenge: pkceChallenge(verifier),
  });

  const response = NextResponse.redirect(authorizeUrl);
  const cookieOptions = {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: origin.startsWith("https://"),
    path: "/",
    maxAge: OAUTH_COOKIE_SEC,
  };
  response.cookies.set(GITHUB_STATE_COOKIE, state, cookieOptions);
  response.cookies.set(GITHUB_VERIFIER_COOKIE, verifier, cookieOptions);
  response.cookies.set("fk_oauth_next", next, cookieOptions);
  return response;
}
