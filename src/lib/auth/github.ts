import "server-only";

import { createHash, randomBytes } from "node:crypto";

export const GITHUB_STATE_COOKIE = "fk_oauth_state";
export const GITHUB_VERIFIER_COOKIE = "fk_oauth_verifier";
export const OAUTH_COOKIE_SEC = 10 * 60;

export type GitHubUser = {
  id: number;
  login: string;
  name: string | null;
  email: string | null;
  created_at: string;
};

export type GitHubEmail = {
  email: string;
  primary: boolean;
  verified: boolean;
  visibility: string | null;
};

export function newOAuthState(): string {
  return randomBytes(32).toString("base64url");
}

export function newPkceVerifier(): string {
  return randomBytes(64).toString("base64url");
}

export function pkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function getRequestOrigin(request: Request): string {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") ?? "https";
  if (forwardedHost) return `${forwardedProto}://${forwardedHost.split(",")[0].trim()}`;
  return new URL(request.url).origin;
}

export function buildAuthorizeUrl(opts: {
  clientId: string;
  state: string;
  challenge: string;
}): string {
  // redirect_uri is intentionally omitted: GitHub then uses the first
  // callback URL registered on the OAuth app. Sending it explicitly was
  // rejected with a 404 on this app despite an identical-looking
  // registration, so let GitHub use its own stored value.
  const params = new URLSearchParams({
    client_id: opts.clientId,
    scope: "user:email",
    state: opts.state,
    code_challenge: opts.challenge,
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

async function githubFetch<T>(path: string, accessToken: string): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "ForgeKit",
    },
  });
  if (!res.ok) {
    throw new Error(`GitHub API ${path} failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function exchangeCodeForToken(opts: {
  code: string;
  verifier: string;
}): Promise<string | null> {
  const clientId = process.env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = process.env.GITHUB_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  const res = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code: opts.code,
      code_verifier: opts.verifier,
    }),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as { access_token?: string; error?: string };
  return data.access_token ?? null;
}

export async function fetchGitHubProfile(accessToken: string): Promise<{
  user: GitHubUser;
  emails: GitHubEmail[];
}> {
  const [user, emails] = await Promise.all([
    githubFetch<GitHubUser>("/user", accessToken),
    githubFetch<GitHubEmail[]>("/user/emails", accessToken).catch(
      () => [] as GitHubEmail[],
    ),
  ]);
  return { user, emails };
}

export function pickPrimaryEmail(
  user: GitHubUser,
  emails: GitHubEmail[],
): { email: string | null; emailVerified: boolean } {
  const primary = emails.find((e) => e.primary);
  if (primary) return { email: primary.email, emailVerified: primary.verified };
  const verified = emails.find((e) => e.verified);
  if (verified) return { email: verified.email, emailVerified: true };
  if (user.email) return { email: user.email, emailVerified: false };
  return { email: null, emailVerified: false };
}
