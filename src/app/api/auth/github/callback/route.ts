import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createServiceClient, isDbConfigured } from "@/lib/db/service";
import {
  GITHUB_STATE_COOKIE,
  GITHUB_VERIFIER_COOKIE,
  exchangeCodeForToken,
  fetchGitHubProfile,
  getRequestOrigin,
  pickPrimaryEmail,
} from "@/lib/auth/github";
import { upsertGitHubUser } from "@/lib/auth/users";
import { completeSignIn } from "@/lib/auth/complete-signin";
import { sessionCookie } from "@/lib/auth/session-cookie";
import { NEW_KEY_FLASH_COOKIE } from "@/lib/api-keys/constants";
import { safeInternalPath } from "@/lib/auth/safe-internal-path";

function errorRedirect(request: Request, code: string) {
  return NextResponse.redirect(
    new URL(`/login?error=${code}`, getRequestOrigin(request)),
  );
}

export async function GET(request: Request) {
  if (!isDbConfigured() || !process.env.SESSION_SECRET?.trim()) {
    return errorRedirect(request, "config");
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  if (error) return errorRedirect(request, "auth");
  if (!code || !state) return errorRedirect(request, "auth");

  const cookieStore = await cookies();
  const expectedState = cookieStore.get(GITHUB_STATE_COOKIE)?.value;
  const verifier = cookieStore.get(GITHUB_VERIFIER_COOKIE)?.value;
  const next = safeInternalPath(cookieStore.get("fk_oauth_next")?.value);

  if (!expectedState || expectedState !== state || !verifier) {
    return errorRedirect(request, "invalid_link");
  }

  const origin = getRequestOrigin(request);
  const redirectUri = `${origin}/api/auth/github/callback`;
  const accessToken = await exchangeCodeForToken({ code, redirectUri, verifier });
  if (!accessToken) return errorRedirect(request, "auth");

  let user: Awaited<ReturnType<typeof fetchGitHubProfile>>;
  try {
    user = await fetchGitHubProfile(accessToken);
  } catch {
    return errorRedirect(request, "auth");
  }

  const { email, emailVerified } = pickPrimaryEmail(user.user, user.emails);
  const service = createServiceClient();
  const userId = await upsertGitHubUser({
    service,
    githubId: String(user.user.id),
    githubUsername: user.user.login,
    email,
    emailVerified,
  });

  const result = await completeSignIn({
    service,
    userId,
    email,
    provider: "github",
    emailVerified,
    githubId: String(user.user.id),
    githubUsername: user.user.login,
    request,
  });

  const destination = new URL(next, origin);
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
      secure: response.headers.get("x-forwarded-proto") === "https" ||
        new URL(request.url).protocol === "https:",
      maxAge: 300,
      path: "/",
      sameSite: "lax",
    });
  }
  response.cookies.delete(GITHUB_STATE_COOKIE);
  response.cookies.delete(GITHUB_VERIFIER_COOKIE);
  response.cookies.delete("fk_oauth_next");
  return response;
}
