/**
 * Base URL for same-origin HTML re-fetch during markdown conversion.
 * On the Studio, FORGEKIT_INTERNAL_PORT (set by deploy-site.sh) points at
 * this instance's loopback port so the converter never bounces through
 * Cloudflare. Otherwise use the request host, or loopback in dev.
 * The x-forgekit-markdown-skip header prevents nested conversion.
 */
export function markdownOriginBase(requestHost?: string | null): string {
  const internalPort = process.env.FORGEKIT_INTERNAL_PORT?.trim();
  if (internalPort) {
    return `http://127.0.0.1:${internalPort}`;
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
