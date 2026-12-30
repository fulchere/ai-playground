/** Start the GitHub OAuth flow (server-side, PKCE). Redirects the browser
 * to /api/auth/github, which continues to github.com. */
export async function signInWithGitHub(next = "/dashboard") {
  if (typeof window === "undefined") {
    return { error: new Error("signInWithGitHub must run in the browser") };
  }
  window.location.href = `/api/auth/github?next=${encodeURIComponent(next)}`;
  return { error: null };
}
