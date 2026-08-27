import {
  getAllPublishedSlugs,
  HUB_PATHS,
  STATIC_PATHS,
  THREE_WAY_COMPARISONS,
} from "@/lib/pseo/data";
import { getPublishedPagePaths } from "@/lib/pseo/page-paths";
import { isSupabaseServiceConfigured } from "@/lib/supabase/service";
import { APP_URL, MAX_URLS_PER_SITEMAP, type SitemapSegment } from "@/lib/seo/constants";
import { contentHash, hashToLastmod } from "@/lib/seo/metadata";

export type SitemapEntry = {
  url: string;
  lastModified?: string;
};

function entry(path: string, lastModified?: string, hashSource?: string): SitemapEntry {
  const hash = contentHash(hashSource ?? path);
  return {
    url: `${APP_URL}${path}`,
    lastModified: lastModified ?? hashToLastmod(hash),
  };
}

export function getStaticSitemapEntries(): SitemapEntry[] {
  return STATIC_PATHS.map((p) => entry(p));
}

export function getHubSitemapEntries(): SitemapEntry[] {
  return HUB_PATHS.map((p) => entry(p));
}

function jsonSegmentEntries(segment: SitemapSegment): SitemapEntry[] {
  switch (segment) {
    case "static":
      return getStaticSitemapEntries();
    case "hubs":
      return getHubSitemapEntries();
    case "screenshots":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "screenshot")
        .map((e) => entry(e.path, undefined, e.slug));
    case "pdf-conversions":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "pdf")
        .map((e) => entry(e.path, undefined, e.slug));
    case "qr-codes":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "qr")
        .map((e) => entry(e.path, undefined, e.slug));
    case "comparisons": {
      const twoWay = getAllPublishedSlugs()
        .filter((e) => e.template === "comparison")
        .map((e) => entry(e.path, undefined, e.slug));
      const threeWay = THREE_WAY_COMPARISONS.map(({ a, b }) =>
        entry(`/comparisons/${a}-vs-${b}-vs-forgekit`, undefined, `${a}-${b}`),
      );
      return [...twoWay, ...threeWay];
    }
    case "alternatives":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "alternative")
        .map((e) => entry(e.path, undefined, e.slug));
    case "integrations":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "integration")
        .map((e) => entry(e.path, undefined, e.slug));
    case "best-api":
      return getAllPublishedSlugs()
        .filter((e) => e.template === "best_api")
        .map((e) => entry(e.path, undefined, e.slug));
    default:
      return [];
  }
}

const SEGMENT_TEMPLATES: Partial<Record<SitemapSegment, string>> = {
  screenshots: "screenshot",
  "pdf-conversions": "pdf",
  "qr-codes": "qr",
  comparisons: "comparison",
  alternatives: "alternative",
  integrations: "integration",
  "best-api": "best_api",
};

async function dbSegmentEntries(segment: SitemapSegment): Promise<SitemapEntry[] | null> {
  if (!isSupabaseServiceConfigured()) return null;

  if (segment === "static") return getStaticSitemapEntries();
  if (segment === "hubs") return getHubSitemapEntries();

  const template = SEGMENT_TEMPLATES[segment];
  if (!template) return null;

  const paths = await getPublishedPagePaths();
  const entries = paths
    .filter((p) => p.template === template)
    .map((p) => entry(p.path, p.updatedAt?.slice(0, 10)));

  if (segment === "comparisons") {
    const threeWay = THREE_WAY_COMPARISONS.map(({ a, b }) =>
      entry(`/comparisons/${a}-vs-${b}-vs-forgekit`, undefined, `${a}-${b}`),
    );
    return [...entries, ...threeWay];
  }

  return entries;
}

export async function getSegmentEntries(segment: SitemapSegment): Promise<SitemapEntry[]> {
  const fromDb = await dbSegmentEntries(segment);
  if (fromDb) return fromDb;
  return jsonSegmentEntries(segment);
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

export async function getAllSitemapChildPaths(): Promise<string[]> {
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
    const entries = await getSegmentEntries(segment);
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

export async function getShardedSegmentEntries(segment: string, shard?: number): Promise<SitemapEntry[]> {
  const entries = await getSegmentEntries(segment as SitemapSegment);
  const shards = shardEntries(entries);
  if (shard !== undefined) {
    return shards[shard - 1] ?? [];
  }
  return shards[0] ?? [];
}
