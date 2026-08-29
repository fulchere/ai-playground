/**
 * Base URL for same-origin HTML re-fetch during markdown conversion.
 * Prefer VERCEL_URL so the request stays on the deployment and does not
 * bounce through Cloudflare's edge (which could re-trigger negotiation).
 * In local/dev (no VERCEL_URL), use loopback - not NEXT_PUBLIC_APP_URL  - 
 * so we never hit the production Cloudflare zone from the converter.
 */
export function markdownOriginBase(requestHost?: string | null): string {
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  if (requestHost && !/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(requestHost)) {
    const proto = process.env.NODE_ENV === "production" ? "https" : "http";
    return `${proto}://${requestHost}`;
  }
  const port = process.env.PORT || "3000";
  return `http://127.0.0.1:${port}`;
}

/** Internal header set by proxy rewrite; required by the converter route. */
export const MARKDOWN_INTERNAL_HEADER = "x-forgekit-markdown-internal";
export const MARKDOWN_PATH_HEADER = "x-forgekit-markdown-path";
export const MARKDOWN_INTERNAL_VALUE = "1";
