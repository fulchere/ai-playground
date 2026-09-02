export type PageStatus = "draft" | "published" | "noindex" | "archived";

export type PageTemplate =
  | "screenshot"
  | "pdf"
  | "qr"
  | "comparison"
  | "alternative"
  | "best_api"
  | "integration"
  | "workflow"
  | "hub"
  | "tool";

export type PseoPage = {
  slug: string;
  template: PageTemplate;
  category?: string;
  title: string;
  metaTitle?: string;
  metaDescription?: string;
  attributes: Record<string, unknown>;
  tags: string[];
  status: PageStatus;
  contentHash?: string;
  wordCount?: number;
  uniquenessScore?: number;
  dataPointCount?: number;
  publishedAt?: string;
  updatedAt?: string;
};

export type InternalLink = {
  href: string;
  title: string;
  anchorText: string;
  type: "hub" | "sibling" | "cross_category" | "editorial";
};

export type BenchmarkSnapshot = {
  status: "pending" | "measured" | "stale";
  provider: string;
  measuredAt?: string;
  corpusVersion?: string;
  p50Ms?: number;
  p95Ms?: number;
  successRate?: number;
  sampleRuns?: number;
  sampleUrls?: number;
  runIds?: string[];
  methodologyUrl?: string;
};

export type Competitor = {
  slug: string;
  name: string;
  category: string;
  pricingTiers: Array<{ name: string; price: number; unit: string; requests?: number }>;
  featureMatrix: Record<string, boolean | string | number>;
  strengths: string[];
  weaknesses: string[];
  lastVerified: string;
  benchmarkSnapshot?: BenchmarkSnapshot;
  verdict?: string;
  migrationNotes?: string[];
  faqs?: Array<{ question: string; answer: string }>;
};

export type ScreenshotTarget = {
  slug: string;
  domain: string;
  name: string;
  category: string;
  tags: string[];
  loadTimeMs?: number;
  techStack?: string[];
  mobileScore?: number;
  configTips?: string[];
};

export type PdfFormat = {
  slug: string;
  format: string;
  title: string;
  description: string;
  tags: string[];
  faqs?: Array<{ question: string; answer: string }>;
  lastVerified?: string;
  setupNotes?: string[];
  benchmarks?: {
    avgConversionSec?: number | string;
    maxFileSizeMb?: number | string;
    creditsPerConversion?: number | string;
    inputMode?: "url" | "html" | "pipeline";
  };
};

export type QrUseCase = {
  slug: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  exampleData?: string;
};

export type Integration = {
  slug: string;
  name: string;
  category: string;
  description: string;
  tags: string[];
  starterRepo?: string;
  faqs?: Array<{ question: string; answer: string }>;
  lastVerified?: string;
  setupNotes?: string[];
  benchmarks?: Record<string, number | string>;
};

export type BestApiEntry = {
  utility: string;
  language: string;
  slug: string;
  title: string;
  description: string;
  tags: string[];
  faqs?: Array<{ question: string; answer: string }>;
  lastVerified?: string;
  setupNotes?: string[];
  benchmarks?: Record<string, number | string>;
};
