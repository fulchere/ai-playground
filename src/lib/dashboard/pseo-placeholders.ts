import type { PseoDbStats } from "@/lib/pseo/db-stats";

export const EMPTY_PSEO_STATS: PseoDbStats = {
  source: "json_fallback",
  totalPages: 0,
  published: 0,
  noindex: 0,
  lastUpdated: null,
  byTemplate: {},
  linkCount: 0,
  dataPointCount: 0,
  competitorCount: 0,
};

export const EMPTY_GSC_TOTALS = {
  clicks: 0,
  impressions: 0,
  ctr: 0,
  avgPosition: null as number | null,
  indexRate: null as number | null,
};

export const PLACEHOLDER_POSITION_BUCKETS = [
  { bucket: "1–3", count: 0 },
  { bucket: "4–10", count: 0 },
  { bucket: "11–20", count: 0 },
  { bucket: "21+", count: 0 },
];

const SEGMENT_TEMPLATE_NAMES = [
  "comparison",
  "alternative",
  "integration",
  "screenshot",
  "pdf",
  "qr",
  "workflow",
  "best-api",
] as const;

export type PlaceholderSegment = {
  name: string;
  published: number;
  noindex: number;
};

export const PLACEHOLDER_SEGMENTS: PlaceholderSegment[] =
  SEGMENT_TEMPLATE_NAMES.map((name) => ({
    name,
    published: 0,
    noindex: 0,
  }));
