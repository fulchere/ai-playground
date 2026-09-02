export const VISITOR_COOKIE = "fk_vid";
export const VISITOR_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

const EXCLUDED_PREFIXES = [
  "/api",
  "/dashboard",
  "/auth",
  "/embed",
  "/mcp",
  "/_next",
  "/.well-known",
];

const SKIP_EXTENSION = /\.(?:xml|txt|json|js|map|ico|css|woff2?)$/i;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const BOT_UA =
  /bot|crawl|spider|slurp|facebookexternalhit|mediapartners|bingpreview|bytespider|wget|curl|python-requests|scrapy|headless/i;

/** AI training/search crawlers tracked server-side (not dropped). */
const AI_CRAWLER_UA =
  /gptbot|chatgpt-user|claudebot|claude-web|perplexitybot|anthropic-ai|google-extended|cohere-ai/i;

export function isAiCrawlerUserAgent(ua: string | null): boolean {
  if (!ua) return false;
  return AI_CRAWLER_UA.test(ua);
}

export function visitorCookieOptions(): {
  httpOnly: true;
  maxAge: number;
  path: string;
  sameSite: "lax";
  secure: boolean;
} {
  return {
    httpOnly: true,
    maxAge: VISITOR_COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  };
}

export function parseVisitorId(raw: string | undefined | null): string | null {
  if (!raw) return null;
  const value = raw.trim();
  return UUID_RE.test(value) ? value.toLowerCase() : null;
}

export function shouldTrackVisitPath(path: string): boolean {
  if (!path.startsWith("/") || path.includes("..") || path.includes("\0")) {
    return false;
  }
  if (SKIP_EXTENSION.test(path)) return false;
  const lower = path.toLowerCase();
  return !EXCLUDED_PREFIXES.some((p) => lower === p || lower.startsWith(`${p}/`));
}

export function sanitizeVisitPath(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  let path = trimmed;
  try {
    if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
      path = new URL(trimmed).pathname;
    }
  } catch {
    return null;
  }
  const q = path.indexOf("?");
  if (q >= 0) path = path.slice(0, q);
  const hash = path.indexOf("#");
  if (hash >= 0) path = path.slice(0, hash);
  if (path.length > 500) path = path.slice(0, 500);
  if (!shouldTrackVisitPath(path)) return null;
  return path;
}

export function sanitizeReferrer(
  raw: string | undefined | null,
  requestOrigin: string,
): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.origin === requestOrigin) return null;
    url.username = "";
    url.password = "";
    url.hash = "";
    return url.toString().slice(0, 500);
  } catch {
    return null;
  }
}

export function isBotUserAgent(ua: string | null): boolean {
  if (!ua) return false;
  return BOT_UA.test(ua);
}
