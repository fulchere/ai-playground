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
  "static",
  "hubs",
  "screenshots",
  "pdf-conversions",
  "qr-codes",
  "comparisons",
  "alternatives",
  "integrations",
  "best-api",
] as const;

export type SitemapSegment = (typeof SITEMAP_SEGMENTS)[number];

export const MAX_URLS_PER_SITEMAP = 5000;
