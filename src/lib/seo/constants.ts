export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev";

export const SITE_NAME = "ForgeKit";

export const HUB_ROUTES = {
  screenshots: "/screenshots",
  pdf: "/pdf",
  qr: "/qr-codes",
  comparisons: "/comparisons",
  alternatives: "/alternatives",
  integrations: "/integrations",
  bestApi: "/best-api",
} as const;

export const SITEMAP_SEGMENTS = [
  "commercial",
  "static",
  "hubs",
  "comparisons",
  "best-api",
  "pdf-conversions",
  "alternatives",
  "integrations",
  "workflows",
  "screenshots-head",
  "qr-codes",
] as const;

export type SitemapSegment = (typeof SITEMAP_SEGMENTS)[number];

/** Playbook cap: smaller shards improve per-segment indexation tracking. */
export const MAX_URLS_PER_SITEMAP = 500;
