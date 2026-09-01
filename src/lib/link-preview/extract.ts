import * as cheerio from "cheerio";

export type LinkPreviewResult = {
  url: string;
  title: string | null;
  description: string | null;
  image: string | null;
  favicon: string | null;
  logo: string | null;
  siteName: string | null;
  author: string | null;
  publishedTime: string | null;
  locale: string | null;
  twitterCard: string | null;
  canonicalUrl: string | null;
};

function getMeta(
  $: cheerio.CheerioAPI,
  prop: string,
): string | undefined {
  return (
    $(`meta[property="${prop}"]`).attr("content") ??
    $(`meta[name="${prop}"]`).attr("content") ??
    undefined
  );
}

function resolveUrl(href: string | undefined, base: string): string | null {
  if (!href) return null;
  try {
    return new URL(href, base).href;
  } catch {
    return href;
  }
}

function parseJsonLdPublisher(html: string): {
  author?: string;
  publishedTime?: string;
  logo?: string;
} {
  const out: { author?: string; publishedTime?: string; logo?: string } = {};
  const matches = html.matchAll(
    /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );
  for (const match of matches) {
    try {
      const data = JSON.parse(match[1]!) as Record<string, unknown>;
      const items = Array.isArray(data["@graph"])
        ? (data["@graph"] as Record<string, unknown>[])
        : [data];
      for (const item of items) {
        if (!out.author && typeof item.author === "object" && item.author) {
          const a = item.author as { name?: string };
          if (a.name) out.author = a.name;
        }
        if (!out.author && typeof item.author === "string") {
          out.author = item.author;
        }
        if (!out.publishedTime && typeof item.datePublished === "string") {
          out.publishedTime = item.datePublished;
        }
        if (!out.logo && typeof item.publisher === "object" && item.publisher) {
          const p = item.publisher as { logo?: string | { url?: string } };
          if (typeof p.logo === "string") out.logo = p.logo;
          else if (p.logo?.url) out.logo = p.logo.url;
        }
      }
    } catch {
      /* skip invalid JSON-LD */
    }
  }
  return out;
}

function resolveFavicon($: cheerio.CheerioAPI, base: string): string | null {
  const selectors = [
    'link[rel="apple-touch-icon"]',
    'link[rel="icon"][sizes="32x32"]',
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="mask-icon"]',
  ];
  for (const sel of selectors) {
    const href = $(sel).first().attr("href");
    const resolved = resolveUrl(href, base);
    if (resolved) return resolved;
  }
  return null;
}

function resolveLogo($: cheerio.CheerioAPI, base: string): string | null {
  const ogLogo = getMeta($, "og:logo");
  if (ogLogo) return resolveUrl(ogLogo, base);

  const apple = $('link[rel="apple-touch-icon"]').first().attr("href");
  return resolveUrl(apple, base);
}

export async function extractLinkPreview(
  targetUrl: string,
  html: string,
): Promise<LinkPreviewResult> {
  const $ = cheerio.load(html);
  const jsonLd = parseJsonLdPublisher(html);

  const titleText = $("title").first().text().trim();
  const title =
    getMeta($, "og:title") ??
    getMeta($, "twitter:title") ??
    (titleText || null);

  const description =
    getMeta($, "og:description") ??
    getMeta($, "description") ??
    getMeta($, "twitter:description") ??
    null;

  const image =
    resolveUrl(getMeta($, "og:image"), targetUrl) ??
    resolveUrl(getMeta($, "twitter:image"), targetUrl);

  const canonical = $('link[rel="canonical"]').attr("href");

  return {
    url: targetUrl,
    title,
    description,
    image,
    favicon: resolveFavicon($, targetUrl),
    logo: resolveLogo($, targetUrl) ?? resolveUrl(jsonLd.logo, targetUrl),
    siteName: getMeta($, "og:site_name") ?? null,
    author:
      getMeta($, "article:author") ??
      getMeta($, "author") ??
      jsonLd.author ??
      null,
    publishedTime:
      getMeta($, "article:published_time") ??
      getMeta($, "article:modified_time") ??
      jsonLd.publishedTime ??
      null,
    locale: getMeta($, "og:locale") ?? $("html").attr("lang") ?? null,
    twitterCard: getMeta($, "twitter:card") ?? null,
    canonicalUrl: resolveUrl(canonical, targetUrl),
  };
}
