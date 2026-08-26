import {
  getAllPublishedSlugs,
  HUB_PATHS,
  STATIC_PATHS,
  THREE_WAY_COMPARISONS,
} from "@/lib/pseo/data";
import { APP_URL, MAX_URLS_PER_SITEMAP, type SitemapSegment } from "@/lib/seo/constants";
import { contentHash, hashToLastmod } from "@/lib/seo/metadata";

export type SitemapEntry = {
  url: string;
  lastModified?: string;
};

function entry(path: string, hashSource?: string): SitemapEntry {
  const hash = contentHash(hashSource ?? path);
  return {
    url: `${APP_URL}${path}`,
    lastModified: hashToLastmod(hash),
  };
}

export function getStaticSitemapEntries(): SitemapEntry[] {
  return STATIC_PATHS.map((p) => entry(p));
}

export function getHubSitemapEntries(): SitemapEntry[] {
  return HUB_PATHS.map((p) => entry(p));
}

export function getSegmentEntries(segment: SitemapSegment): SitemapEntry[] {
  switch (segment) {
    case "static":
      return getStaticSitemapEntries();
    case "hubs":
      return getHubSitemapEntries();
    case "screenshots":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "screenshot")
        .map((e) => entry(e.path, e.slug));
    case "pdf-conversions":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "pdf")
        .map((e) => entry(e.path, e.slug));
    case "qr-codes":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "qr")
        .map((e) => entry(e.path, e.slug));
    case "comparisons": {
      const twoWay = getAllPublishedSlugs()
        .filter((e) => e.template === "comparison")
        .map((e) => entry(e.path, e.slug));
      const threeWay = THREE_WAY_COMPARISONS.map(({ a, b }) =>
        entry(`/comparisons/${a}-vs-${b}-vs-forgekit`, `${a}-${b}`),
      );
      return [...twoWay, ...threeWay];
    }
    case "alternatives":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "alternative")
        .map((e) => entry(e.path, e.slug));
    case "integrations":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "integration")
        .map((e) => entry(e.path, e.slug));
    case "best-api":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "best_api")
        .map((e) => entry(e.path, e.slug));
    default:
      return [];
  }
}

export function shardEntries(entries: SitemapEntry[], maxPerShard = MAX_URLS_PER_SITEMAP): SitemapEntry[][] {
  const shards: SitemapEntry[][] = [];
  for (let i = 0; i < entries.length; i += maxPerShard) {
    shards.push(entries.slice(i, i + maxPerShard));
  }
  return shards.length ? shards : [[]];
}

export function buildSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (e) => `  <url>
    <loc>${e.url}</loc>${e.lastModified ? `\n    <lastmod>${e.lastModified}</lastmod>` : ""}
  </url>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

export function buildSitemapIndexXml(segmentPaths: string[]): string {
  const sitemaps = segmentPaths
    .map(
      (path) => `  <sitemap>
    <loc>${APP_URL}${path}</loc>
  </sitemap>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemaps}
</sitemapindex>`;
}

export function getAllSitemapChildPaths(): string[] {
  const paths: string[] = [];
  const segments: SitemapSegment[] = [
    "static",
    "hubs",
    "screenshots",
    "pdf-conversions",
    "qr-codes",
    "comparisons",
    "alternatives",
    "integrations",
    "best-api",
  ];

  for (const segment of segments) {
    const entries = getSegmentEntries(segment);
    const shards = shardEntries(entries);
    if (shards.length <= 1) {
      paths.push(`/sitemaps/${segment}.xml`);
    } else {
      for (let i = 0; i < shards.length; i++) {
        paths.push(`/sitemaps/${segment}-${i + 1}.xml`);
      }
    }
  }

  return paths;
}

export function resolveSegmentUrl(segmentParam: string): { segment: string; shard?: number } | null {
  const shardMatch = segmentParam.match(/^(.+)-(\d+)\.xml$/);
  if (shardMatch) {
    return { segment: shardMatch[1], shard: parseInt(shardMatch[2], 10) };
  }
  if (segmentParam.endsWith(".xml")) {
    return { segment: segmentParam.replace(/\.xml$/, "") };
  }
  return null;
}

export function getShardedSegmentEntries(segment: string, shard?: number): SitemapEntry[] {
  const entries = getSegmentEntries(segment as SitemapSegment);
  const shards = shardEntries(entries);
  if (shard !== undefined) {
    return shards[shard - 1] ?? [];
  }
  return shards[0] ?? [];
}
