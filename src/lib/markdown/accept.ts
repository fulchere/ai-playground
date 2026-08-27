type MediaRange = {
  type: string;
  subtype: string;
  q: number;
  index: number;
};

function parseMediaRange(raw: string, index: number): MediaRange | null {
  const parts = raw.split(";").map((p) => p.trim());
  const [media = ""] = parts;
  const slash = media.indexOf("/");
  if (slash < 0) return null;

  const type = media.slice(0, slash).toLowerCase();
  const subtype = media.slice(slash + 1).toLowerCase();
  if (!type || !subtype) return null;

  let q = 1;
  for (const param of parts.slice(1)) {
    const eq = param.indexOf("=");
    if (eq < 0) continue;
    const key = param.slice(0, eq).trim().toLowerCase();
    if (key !== "q") continue;
    const value = Number.parseFloat(param.slice(eq + 1).trim());
    if (!Number.isNaN(value)) {
      q = Math.min(1, Math.max(0, value));
    }
  }

  return { type, subtype, q, index };
}

function explicitQuality(
  ranges: MediaRange[],
  type: string,
  subtype: string,
): { q: number; index: number } | null {
  let best: MediaRange | null = null;
  for (const range of ranges) {
    if (range.type !== type || range.subtype !== subtype) continue;
    if (
      !best ||
      range.q > best.q ||
      (range.q === best.q && range.index < best.index)
    ) {
      best = range;
    }
  }
  return best ? { q: best.q, index: best.index } : null;
}

/**
 * True when Accept explicitly prefers text/markdown over text/html.
 * Wildcards (star/star, text/star) do not count as markdown preference.
 * Empty Accept → HTML default.
 */
export function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader?.trim()) return false;

  const ranges = acceptHeader
    .split(",")
    .map((part, index) => parseMediaRange(part.trim(), index))
    .filter((r): r is MediaRange => r !== null);

  if (ranges.length === 0) return false;

  const markdown = explicitQuality(ranges, "text", "markdown");
  if (!markdown || markdown.q <= 0) return false;

  const html = explicitQuality(ranges, "text", "html");
  if (!html) return true;
  if (markdown.q !== html.q) return markdown.q > html.q;
  // Equal q: earlier listing wins
  return markdown.index < html.index;
}

const SKIP_EXACT = new Set([
  "/llms.txt",
  "/openapi.json",
  "/auth.md",
  "/robots.txt",
  "/sitemap.xml",
  "/favicon.ico",
  "/mcp",
  "/login",
  "/signup",
]);

const SKIP_PREFIXES = [
  "/api/",
  "/mcp/",
  "/dashboard/",
  "/auth/",
  "/embed/",
  "/_next/",
  "/.well-known/",
  "/sitemaps/",
] as const;

const SKIP_SUFFIXES = [
  ".svg",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".xml",
  ".json",
  ".txt",
  ".js",
  ".css",
  ".map",
  ".woff",
  ".woff2",
] as const;

/** Paths that should never be converted to markdown. */
export function isMarkdownEligiblePath(pathname: string): boolean {
  if (SKIP_EXACT.has(pathname)) return false;
  if (pathname === "/dashboard") return false;
  for (const prefix of SKIP_PREFIXES) {
    if (pathname.startsWith(prefix)) return false;
  }
  const lower = pathname.toLowerCase();
  for (const suffix of SKIP_SUFFIXES) {
    if (lower.endsWith(suffix)) return false;
  }
  return true;
}
