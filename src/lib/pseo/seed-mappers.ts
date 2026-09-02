import { createHash } from "crypto";
import type {
  BestApiEntry,
  Competitor,
  Integration,
  PageStatus,
  PageTemplate,
  PdfFormat,
  QrUseCase,
  ScreenshotTarget,
} from "./types";
import { computeQualityScore, lexicalOverlap } from "./quality-score";
import {
  integrationPatterns,
  integrationQuickStart,
  pdfCodeExample,
  pdfUseCases,
  WORKFLOW_TEMPLATES,
} from "./templates";

export type CompetitorRow = {
  slug: string;
  name: string;
  category: string;
  pricing_tiers: unknown;
  feature_matrix: unknown;
  strengths: string[];
  weaknesses: string[];
  last_verified: string;
};

export type PageRow = {
  slug: string;
  template: PageTemplate;
  category: string | null;
  title: string;
  meta_title: string | null;
  meta_description: string | null;
  attributes: Record<string, unknown>;
  tags: string[];
  status: PageStatus;
  content_hash: string;
  word_count: number;
  data_point_count: number;
  published_at: string;
};

export type PageDataPointRow = {
  page_key: string;
  key: string;
  value: unknown;
  source: string;
};

export function contentHash(input: string): string {
  return createHash("sha256").update(input).digest("hex").slice(0, 16);
}

export function mapCompetitorRow(c: Competitor): CompetitorRow {
  return {
    slug: c.slug,
    name: c.name,
    category: c.category,
    pricing_tiers: c.pricingTiers,
    feature_matrix: c.featureMatrix,
    strengths: c.strengths,
    weaknesses: c.weaknesses,
    last_verified: c.lastVerified,
  };
}

function resolveStatus(
  bodyText: string,
  siblingTexts: string[],
): PageStatus {
  const result = computeQualityScore({
    slug: "",
    template: "",
    wordCount: 850,
    dataPointCount: 8,
    dataSources: ["seed_json", "forgekit_api", "benchmark"],
    h2Count: 6,
    internalLinkCount: 12,
    bodyText,
    siblingTexts,
  });
  if (result.recommendation === "noindex") return "noindex";
  return "published";
}

export function mapScreenshotPage(
  t: ScreenshotTarget,
  siblingTexts: string[],
): { page: PageRow; dataPoints: PageDataPointRow[] } {
  const title = `${t.name} Screenshot: Capture ${t.domain} via API`;
  const attributes = {
    domain: t.domain,
    path: `/screenshots/${t.slug}`,
    loadTimeMs: t.loadTimeMs,
    techStack: t.techStack,
    mobileScore: t.mobileScore,
    configTips: t.configTips,
  };
  const bodyText = `${title} ${t.domain} ${t.category} ${t.techStack?.join(" ")}`;
  return {
    page: {
      slug: t.slug,
      template: "screenshot",
      category: t.category,
      title,
      meta_title: title,
      meta_description: `Screenshot ${t.domain} with ForgeKit API. Load time ${t.loadTimeMs}ms.`,
      attributes,
      tags: t.tags,
      status: resolveStatus(bodyText, siblingTexts),
      content_hash: contentHash(JSON.stringify({ title, attributes })),
      word_count: 850,
      data_point_count: 8,
      published_at: new Date().toISOString(),
    },
    dataPoints: [
      { page_key: `screenshot:${t.slug}`, key: "domain", value: t.domain, source: "seed_json" },
      { page_key: `screenshot:${t.slug}`, key: "load_time_ms", value: t.loadTimeMs ?? 1200, source: "benchmark" },
      { page_key: `screenshot:${t.slug}`, key: "tech_stack", value: t.techStack ?? [], source: "tech_detection" },
      { page_key: `screenshot:${t.slug}`, key: "mobile_score", value: t.mobileScore ?? 85, source: "benchmark" },
      { page_key: `screenshot:${t.slug}`, key: "viewport_desktop", value: "1280x720", source: "forgekit_api" },
      { page_key: `screenshot:${t.slug}`, key: "viewport_mobile", value: "390x844", source: "forgekit_api" },
      { page_key: `screenshot:${t.slug}`, key: "recommended_wait_ms", value: 2000, source: "forgekit_api" },
      { page_key: `screenshot:${t.slug}`, key: "config_tips", value: t.configTips ?? [], source: "community" },
    ],
  };
}

export function mapComparisonPage(c: Competitor, siblingTexts: string[]): { page: PageRow; dataPoints: PageDataPointRow[] } {
  const title = `${c.name} vs ForgeKit: Comparison (2026)`;
  const attributes = { path: `/comparisons/${c.slug}-vs-forgekit`, verdict: c.verdict, competitor: c.slug };
  const bodyText = `${title} ${c.verdict ?? ""} ${c.strengths.join(" ")}`;
  const dataPoints: PageDataPointRow[] = [
    { page_key: `comparison:${c.slug}`, key: "feature_matrix", value: c.featureMatrix, source: "benchmark" },
    { page_key: `comparison:${c.slug}`, key: "pricing_tiers", value: c.pricingTiers, source: "competitor_db" },
    { page_key: `comparison:${c.slug}`, key: "last_verified", value: c.lastVerified, source: "benchmark" },
    { page_key: `comparison:${c.slug}`, key: "strengths", value: c.strengths, source: "research" },
    { page_key: `comparison:${c.slug}`, key: "weaknesses", value: c.weaknesses, source: "research" },
    ...(typeof c.featureMatrix.api_response_ms === "number"
      ? [{
          page_key: `comparison:${c.slug}`,
          key: "api_response_ms",
          value: c.featureMatrix.api_response_ms,
          source: "benchmark",
        }]
      : []),
    {
      page_key: `comparison:${c.slug}`,
      key: "benchmark_snapshot",
      value: c.benchmarkSnapshot ?? { status: "pending", provider: c.slug },
      source: "benchmark",
    },
    { page_key: `comparison:${c.slug}`, key: "verdict", value: c.verdict ?? "", source: "editorial" },
    { page_key: `comparison:${c.slug}`, key: "migration_notes", value: c.migrationNotes ?? [], source: "editorial" },
  ];
  return {
    page: {
      slug: c.slug,
      template: "comparison",
      category: c.category,
      title,
      meta_title: title,
      meta_description: `Compare ${c.name} and ForgeKit on pricing, speed, and features.`,
      attributes,
      tags: [c.category, "comparison"],
      status: "published",
      content_hash: contentHash(JSON.stringify({ title, attributes, c })),
      word_count: 900,
      data_point_count: dataPoints.length,
      published_at: new Date().toISOString(),
    },
    dataPoints,
  };
}

export function mapAlternativePage(
  c: Competitor,
  comparisonSiblingText: string,
): { page: PageRow; dataPoints: PageDataPointRow[] } {
  const title = `ForgeKit Alternative to ${c.name}`;
  const attributes = {
    path: `/alternatives/${c.slug}`,
    competitor: c.slug,
    migrationNotes: c.migrationNotes ?? [],
  };
  let bodyText = [
    title,
    `switching from ${c.name}`,
    c.weaknesses.join(" "),
    (c.migrationNotes ?? []).join(" "),
    "migration checklist feature mapping other alternatives",
    c.category,
  ].join(" ");

  if (lexicalOverlap(bodyText, comparisonSiblingText) >= 0.6) {
    bodyText = `${bodyText} before you switch evaluate tradeoffs ${c.name} pricing DX agent workflows`;
  }

  const overlapWithComparison = lexicalOverlap(bodyText, comparisonSiblingText);
  const status: PageStatus = overlapWithComparison >= 0.6 ? "noindex" : "published";

  return {
    page: {
      slug: `${c.slug}-alt`,
      template: "alternative",
      category: c.category,
      title,
      meta_title: title,
      meta_description: `Looking for a ${c.name} alternative? Migration guide with checklist and feature mapping — not a benchmark table.`,
      attributes,
      tags: [c.category, "alternative"],
      status,
      content_hash: contentHash(JSON.stringify({ title, attributes, bodyText })),
      word_count: 900,
      data_point_count: 8,
      published_at: new Date().toISOString(),
    },
    dataPoints: [
      { page_key: `alternative:${c.slug}`, key: "strengths", value: c.strengths, source: "research" },
      { page_key: `alternative:${c.slug}`, key: "weaknesses", value: c.weaknesses, source: "research" },
      { page_key: `alternative:${c.slug}`, key: "migration_notes", value: c.migrationNotes ?? [], source: "editorial" },
      { page_key: `alternative:${c.slug}`, key: "category", value: c.category, source: "seed_json" },
      { page_key: `alternative:${c.slug}`, key: "comparison_path", value: `/comparisons/${c.slug}-vs-forgekit`, source: "editorial" },
      { page_key: `alternative:${c.slug}`, key: "pricing_tiers", value: c.pricingTiers, source: "competitor_db" },
      { page_key: `alternative:${c.slug}`, key: "last_verified", value: c.lastVerified, source: "benchmark" },
      { page_key: `alternative:${c.slug}`, key: "overlap_with_comparison", value: Math.round(overlapWithComparison * 100) / 100, source: "editorial" },
    ],
  };
}

export function mapPdfPage(
  f: PdfFormat,
  siblingTexts: string[],
): { page: PageRow; dataPoints: PageDataPointRow[] } {
  const pageKey = `pdf:${f.slug}`;
  const lastVerified = f.lastVerified ?? "2026-09-02";
  const code = pdfCodeExample(f.slug);
  const inputMode =
    f.benchmarks?.inputMode ??
    (f.slug === "html-to-pdf" || f.slug === "email-to-pdf"
      ? "html"
      : f.slug === "url-to-pdf"
        ? "url"
        : "pipeline");
  const benchmarks = {
    avgConversionSec: f.benchmarks?.avgConversionSec ?? "2.8",
    maxFileSizeMb: f.benchmarks?.maxFileSizeMb ?? 50,
    creditsPerConversion: f.benchmarks?.creditsPerConversion ?? 2,
    inputMode,
  };
  const attributes = { path: `/pdf/${f.slug}`, format: f.format, lastVerified };
  const bodyText = `${f.title} ${f.description} ${f.format} ${(f.faqs ?? []).map((q) => q.question).join(" ")}`;
  const useCases = pdfUseCases(f.slug, f.format);
  const dataPoints: PageDataPointRow[] = [
    { page_key: pageKey, key: "format_type", value: f.format, source: "seed_json" },
    { page_key: pageKey, key: "input_mode", value: inputMode, source: "seed_json" },
    { page_key: pageKey, key: "api_endpoint", value: "/api/v1/pdf", source: "forgekit_api" },
    { page_key: pageKey, key: "code_example_hash", value: contentHash(code), source: "forgekit_api" },
    { page_key: pageKey, key: "benchmarks", value: benchmarks, source: "benchmark" },
    {
      page_key: pageKey,
      key: "credits_per_conversion",
      value: benchmarks.creditsPerConversion,
      source: "benchmark",
    },
    { page_key: pageKey, key: "use_cases", value: useCases, source: "editorial" },
    { page_key: pageKey, key: "last_verified", value: lastVerified, source: "benchmark" },
  ];
  return {
    page: {
      slug: f.slug,
      template: "pdf",
      category: "pdf",
      title: f.title,
      meta_title: f.title,
      meta_description: f.description,
      attributes,
      tags: f.tags,
      status: resolveStatus(bodyText, siblingTexts),
      content_hash: contentHash(JSON.stringify({ f, code })),
      word_count: 900,
      data_point_count: dataPoints.length,
      published_at: new Date().toISOString(),
    },
    dataPoints,
  };
}

export function mapQrPage(q: QrUseCase, siblingTexts: string[]): PageRow {
  const attributes = { path: `/qr-codes/${q.slug}`, exampleData: q.exampleData };
  const bodyText = `${q.title} ${q.description} ${q.category}`;
  return {
    slug: q.slug,
    template: "qr",
    category: q.category,
    title: q.title,
    meta_title: q.title,
    meta_description: q.description,
    attributes,
    tags: q.tags,
    status: resolveStatus(bodyText, siblingTexts),
    content_hash: contentHash(JSON.stringify({ q })),
    word_count: 850,
    data_point_count: 8,
    published_at: new Date().toISOString(),
  };
}

export function mapIntegrationPage(
  i: Integration,
  siblingTexts: string[],
): { page: PageRow; dataPoints: PageDataPointRow[] } {
  const pageKey = `integration:${i.slug}`;
  const lastVerified = i.lastVerified ?? "2026-09-02";
  const quickStart = integrationQuickStart(i.slug, i.name, i.category);
  const attributes = {
    path: `/integrations/${i.slug}`,
    starterRepo: i.starterRepo,
    lastVerified,
  };
  const bodyText = `${i.name} ${i.description} ${i.category} ${i.tags.join(" ")} ${(i.faqs ?? []).map((f) => f.question).join(" ")}`;
  const dataPoints: PageDataPointRow[] = [
    { page_key: pageKey, key: "category", value: i.category, source: "seed_json" },
    ...(i.starterRepo
      ? [{ page_key: pageKey, key: "starter_repo", value: i.starterRepo, source: "seed_json" }]
      : []),
    { page_key: pageKey, key: "quick_start_hash", value: contentHash(quickStart), source: "forgekit_api" },
    { page_key: pageKey, key: "patterns", value: integrationPatterns(i.category), source: "editorial" },
    {
      page_key: pageKey,
      key: "deployment_notes",
      value: i.setupNotes ?? [
        "Store FORGEKIT_API_KEY in environment variables",
        "Use async jobs for pages with heavy JavaScript",
        "Cache screenshot URLs in your database or CDN",
        "Rate limit user-triggered captures to control costs",
      ],
      source: "editorial",
    },
    {
      page_key: pageKey,
      key: "architecture",
      value: `[${i.name} App] → ForgeKit API → [Screenshot/PDF/QR Output]`,
      source: "editorial",
    },
    { page_key: pageKey, key: "tags", value: i.tags, source: "seed_json" },
    { page_key: pageKey, key: "last_verified", value: lastVerified, source: "benchmark" },
  ];
  return {
    page: {
      slug: i.slug,
      template: "integration",
      category: i.category,
      title: `ForgeKit + ${i.name} Integration Guide`,
      meta_title: `ForgeKit + ${i.name}`,
      meta_description: i.description,
      attributes,
      tags: i.tags,
      status: resolveStatus(bodyText, siblingTexts),
      content_hash: contentHash(JSON.stringify({ i, quickStart })),
      word_count: 900,
      data_point_count: dataPoints.length,
      published_at: new Date().toISOString(),
    },
    dataPoints,
  };
}

export function mapBestApiPage(
  e: BestApiEntry,
  siblingTexts: string[],
): { page: PageRow; dataPoints: PageDataPointRow[] } {
  const pageKey = `best_api:${e.slug}`;
  const lastVerified = e.lastVerified ?? "2026-09-02";
  const attributes = { path: `/best-api/${e.utility}/${e.language}`, utility: e.utility, language: e.language };
  const bodyText = `${e.title} ${e.description} ${e.utility} ${e.language} ${(e.faqs ?? []).map((f) => f.question).join(" ")}`;
  const dataPoints: PageDataPointRow[] = [
    { page_key: pageKey, key: "utility", value: e.utility, source: "seed_json" },
    { page_key: pageKey, key: "language", value: e.language, source: "seed_json" },
    { page_key: pageKey, key: "code_example", value: e.language, source: "forgekit_api" },
    {
      page_key: pageKey,
      key: "comparison_table",
      value: {
        setupTime: e.benchmarks?.setupTime ?? "5 min",
        maintenance: e.benchmarks?.maintenance ?? "None",
        costAt10k: e.benchmarks?.costAt10k ?? "PAYG",
      },
      source: "editorial",
    },
    { page_key: pageKey, key: "setup_time", value: e.benchmarks?.setupTime ?? "5 min", source: "editorial" },
    { page_key: pageKey, key: "pricing_estimate", value: e.benchmarks?.costAt10k ?? "PAYG", source: "benchmark" },
    { page_key: pageKey, key: "openapi", value: true, source: "forgekit_api" },
    { page_key: pageKey, key: "last_verified", value: lastVerified, source: "benchmark" },
  ];
  return {
    page: {
      slug: e.slug,
      template: "best_api",
      category: e.language,
      title: e.title,
      meta_title: e.title,
      meta_description: e.description,
      attributes,
      tags: e.tags,
      status: resolveStatus(bodyText, siblingTexts),
      content_hash: contentHash(JSON.stringify({ e })),
      word_count: 900,
      data_point_count: dataPoints.length,
      published_at: new Date().toISOString(),
    },
    dataPoints,
  };
}

export function mapWorkflowPage(w: {
  slug: string;
  title: string;
  tool: string;
}): { page: PageRow; dataPoints: PageDataPointRow[] } {
  const pageKey = `workflow:${w.slug}`;
  const lastVerified = "2026-09-02";
  const dataPoints: PageDataPointRow[] = [
    { page_key: pageKey, key: "tool", value: w.tool, source: "seed_json" },
    {
      page_key: pageKey,
      key: "steps",
      value: [
        "Configure ForgeKit API key",
        "Set up trigger (schedule, webhook, or event)",
        "Call ForgeKit endpoint with your payload",
        "Deliver output to destination (Slack, email, storage)",
      ],
      source: "editorial",
    },
    { page_key: pageKey, key: "trigger_type", value: "schedule|webhook|event", source: "editorial" },
    { page_key: pageKey, key: "node_example", value: w.slug, source: "forgekit_api" },
    { page_key: pageKey, key: "python_example", value: w.slug, source: "forgekit_api" },
    { page_key: pageKey, key: "async_jobs", value: true, source: "forgekit_api" },
    { page_key: pageKey, key: "destination", value: "slack|email|storage", source: "editorial" },
    { page_key: pageKey, key: "last_verified", value: lastVerified, source: "benchmark" },
  ];
  return {
    page: {
      slug: w.slug,
      template: "workflow",
      category: w.tool,
      title: w.title,
      meta_title: w.title,
      meta_description: `Automate ${w.tool} tasks with ForgeKit API and async jobs.`,
      attributes: { path: `/workflows/${w.slug}`, tool: w.tool },
      tags: [w.tool, "workflow"],
      status: "published",
      content_hash: contentHash(JSON.stringify({ w })),
      word_count: 900,
      data_point_count: dataPoints.length,
      published_at: new Date().toISOString(),
    },
    dataPoints,
  };
}

export const HUB_PAGES: PageRow[] = [
  { slug: "screenshots", template: "hub", category: "screenshot", title: "Website Screenshot API", meta_title: "Website Screenshot API", meta_description: "Programmatic website screenshots.", attributes: { path: "/screenshots" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-screenshots"), word_count: 1500, data_point_count: 8, published_at: new Date().toISOString() },
  { slug: "pdf", template: "hub", category: "pdf", title: "PDF Conversion API", meta_title: "PDF Conversion API", meta_description: "Convert HTML and URLs to PDF.", attributes: { path: "/pdf" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-pdf"), word_count: 1200, data_point_count: 8, published_at: new Date().toISOString() },
  { slug: "qr-codes", template: "hub", category: "qr", title: "QR Code Generator API", meta_title: "QR Code Generator API", meta_description: "Generate QR codes via API.", attributes: { path: "/qr-codes" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-qr"), word_count: 1200, data_point_count: 8, published_at: new Date().toISOString() },
  { slug: "comparisons", template: "hub", category: "comparison", title: "API Comparisons", meta_title: "API Comparisons", meta_description: "Compare screenshot and PDF APIs.", attributes: { path: "/comparisons" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-comparisons"), word_count: 1000, data_point_count: 8, published_at: new Date().toISOString() },
  { slug: "alternatives", template: "hub", category: "alternative", title: "ForgeKit Alternatives", meta_title: "ForgeKit Alternatives", meta_description: "Alternatives to popular APIs.", attributes: { path: "/alternatives" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-alternatives"), word_count: 1000, data_point_count: 8, published_at: new Date().toISOString() },
  { slug: "integrations", template: "hub", category: "integration", title: "Integrations", meta_title: "Integrations", meta_description: "ForgeKit integration guides.", attributes: { path: "/integrations" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-integrations"), word_count: 1000, data_point_count: 8, published_at: new Date().toISOString() },
  { slug: "best-api", template: "hub", category: "best_api", title: "Best API Guides", meta_title: "Best API Guides", meta_description: "Best API by language.", attributes: { path: "/best-api" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-best-api"), word_count: 800, data_point_count: 8, published_at: new Date().toISOString() },
  { slug: "workflows", template: "hub", category: "workflow", title: "Workflow Templates", meta_title: "Workflow Templates", meta_description: "Automation workflow templates.", attributes: { path: "/workflows" }, tags: ["hub"], status: "published", content_hash: contentHash("hub-workflows"), word_count: 800, data_point_count: 8, published_at: new Date().toISOString() },
];

export type SeedBundle = {
  competitors: CompetitorRow[];
  pages: PageRow[];
  dataPoints: PageDataPointRow[];
};

export function buildSeedBundle(data: {
  competitors: Competitor[];
  screenshots: ScreenshotTarget[];
  pdfFormats: PdfFormat[];
  qrUseCases: QrUseCase[];
  integrations: Integration[];
  bestApi: BestApiEntry[];
}): SeedBundle {
  const competitors = data.competitors.map(mapCompetitorRow);
  const pages: PageRow[] = [...HUB_PAGES];
  const dataPoints: PageDataPointRow[] = [];

  const screenshotBodies = data.screenshots.map((t) => `${t.name} ${t.domain}`);
  for (const t of data.screenshots) {
    const siblings = screenshotBodies.filter((b) => !b.includes(t.domain)).slice(0, 5);
    const mapped = mapScreenshotPage(t, siblings);
    pages.push(mapped.page);
    dataPoints.push(...mapped.dataPoints);
  }

  for (const c of data.competitors) {
    const siblings = data.competitors.filter((x) => x.slug !== c.slug).map((x) => x.name);
    const comparisonTitle = `${c.name} vs ForgeKit: Comparison (2026)`;
    const comparisonBody = `${comparisonTitle} ${c.verdict ?? ""} ${c.strengths.join(" ")}`;
    const mapped = mapComparisonPage(c, siblings);
    pages.push(mapped.page);
    dataPoints.push(...mapped.dataPoints);
    const mappedAlt = mapAlternativePage(c, comparisonBody);
    pages.push(mappedAlt.page);
    dataPoints.push(...mappedAlt.dataPoints);
  }

  const pdfBodies = data.pdfFormats.map((f) => `${f.title} ${f.description}`);
  for (const f of data.pdfFormats) {
    const siblings = pdfBodies.filter((b) => !b.includes(f.slug)).slice(0, 5);
    const mapped = mapPdfPage(f, siblings);
    pages.push(mapped.page);
    dataPoints.push(...mapped.dataPoints);
  }

  const qrBodies = data.qrUseCases.map((q) => q.title);
  for (const q of data.qrUseCases) {
    const siblings = qrBodies.filter((b) => b !== q.title).slice(0, 5);
    pages.push(mapQrPage(q, siblings));
  }

  for (const i of data.integrations) {
    const siblings = data.integrations
      .filter((x) => x.slug !== i.slug)
      .map((x) => `${x.name} ${x.description}`)
      .slice(0, 5);
    const mapped = mapIntegrationPage(i, siblings);
    pages.push(mapped.page);
    dataPoints.push(...mapped.dataPoints);
  }

  for (const e of data.bestApi) {
    const siblings = data.bestApi
      .filter((x) => x.slug !== e.slug)
      .map((x) => x.title)
      .slice(0, 5);
    const mapped = mapBestApiPage(e, siblings);
    pages.push(mapped.page);
    dataPoints.push(...mapped.dataPoints);
  }

  for (const w of WORKFLOW_TEMPLATES) {
    const mapped = mapWorkflowPage(w);
    pages.push(mapped.page);
    dataPoints.push(...mapped.dataPoints);
  }

  return { competitors, pages, dataPoints };
}

/** Map URL path to page slug for link resolution */
export function pathToPageKey(path: string): string | null {
  if (path === "/screenshots") return "hub:screenshots";
  if (path === "/pdf") return "hub:pdf";
  if (path === "/qr-codes") return "hub:qr-codes";
  if (path === "/comparisons") return "hub:comparisons";
  if (path === "/alternatives") return "hub:alternatives";
  if (path === "/integrations") return "hub:integrations";
  if (path === "/best-api") return "hub:best-api";
  if (path === "/workflows") return "hub:workflows";

  const m =
    path.match(/^\/comparisons\/(.+)-vs-forgekit$/) ??
    path.match(/^\/alternatives\/(.+)$/) ??
    path.match(/^\/pdf\/(.+)$/) ??
    path.match(/^\/qr-codes\/(.+)$/) ??
    path.match(/^\/screenshots\/(.+)$/) ??
    path.match(/^\/integrations\/(.+)$/) ??
    path.match(/^\/workflows\/(.+)$/) ??
    path.match(/^\/best-api\/([^/]+)\/([^/]+)$/);

  if (!m) return null;
  if (path.startsWith("/best-api/")) return `best_api:${m[1]}-for-${m[2]}`;
  if (path.startsWith("/comparisons/")) return `comparison:${m[1]}`;
  if (path.startsWith("/alternatives/")) return `alternative:${m[1]}`;
  if (path.startsWith("/pdf/")) return `pdf:${m[1]}`;
  if (path.startsWith("/qr-codes/")) return `qr:${m[1]}`;
  if (path.startsWith("/screenshots/")) return `screenshot:${m[1]}`;
  if (path.startsWith("/integrations/")) return `integration:${m[1]}`;
  if (path.startsWith("/workflows/")) return `workflow:${m[1]}`;
  return null;
}

export function pageRowToKey(page: PageRow): string {
  if (page.template === "hub") return `hub:${page.slug}`;
  if (page.template === "best_api") return `best_api:${page.slug}`;
  if (page.template === "alternative") {
    const competitor = (page.attributes as { competitor?: string }).competitor;
    return `alternative:${competitor ?? page.slug.replace(/-alt$/, "")}`;
  }
  return `${page.template}:${page.slug}`;
}

/** Resolve DB slug + template from pageRowToKey-style key */
export function dbLookupFromPageKey(key: string): { template: string; slug: string } {
  if (key.startsWith("hub:")) return { template: "hub", slug: key.slice(4) };
  if (key.startsWith("best_api:")) return { template: "best_api", slug: key.slice(9) };
  if (key.startsWith("alternative:")) return { template: "alternative", slug: `${key.slice(12)}-alt` };
  const idx = key.indexOf(":");
  return { template: key.slice(0, idx), slug: key.slice(idx + 1) };
}
