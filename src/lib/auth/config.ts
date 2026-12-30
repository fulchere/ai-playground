/** Client-safe auth availability flag. Server-side auth additionally
 * requires DATABASE_URL + SESSION_SECRET; see src/lib/auth/session.ts. */
export function isAuthConfigured(): boolean {
  return process.env.NEXT_PUBLIC_AUTH_ENABLED !== "false";
}

export function isGitHubConfigured(): boolean {
  return Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
      process.env.GITHUB_CLIENT_SECRET?.trim(),
  );
}
