import competitorsJson from "../../../data/pseo/competitors.json";
import pdfFormatsJson from "../../../data/pseo/pdf-formats.json";
import qrUseCasesJson from "../../../data/pseo/qr-use-cases.json";
import integrationsJson from "../../../data/pseo/integrations.json";
import bestApiJson from "../../../data/pseo/best-api-matrix.json";
import screenshotTargetsJson from "../../../data/pseo/screenshot-targets.json";
import {
  buildSeedBundle,
  pathToPageKey,
  type SeedBundle,
} from "./seed-mappers";
import { COMMERCIAL_TEMPLATES, MID_INTENT_TEMPLATES } from "./template-priority";
import { isGenericIntegrationQuickStart, isGenericPdfCodeExample } from "./templates";
import type { BestApiEntry, Competitor, Integration, PdfFormat, QrUseCase, ScreenshotTarget } from "./types";

export const T0_TEMPLATES = new Set<string>([
  ...COMMERCIAL_TEMPLATES,
  ...MID_INTENT_TEMPLATES,
]);

export const FALLBACK_LEADER_PATHS = [
  "/comparisons/puppeteer-vs-forgekit",
  "/alternatives/puppeteer",
  "/integrations/nextjs",
  "/best-api/screenshot-api/nodejs",
  "/pdf/html-to-pdf",
  "/workflows/screenshot-to-slack",
] as const;

export type LeaderAudit = {
  path: string;
  template: string | null;
  pageKey: string | null;
  impressions?: number;
  clicks?: number;
  dataPointCount: number;
  dataPointKeys: string[];
  usesGenericFallback: boolean;
  hasFaqs: boolean;
  underEnriched: boolean;
  gaps: string[];
};

export function buildAuditSeedBundle(): SeedBundle {
  return buildSeedBundle({
    competitors: competitorsJson as Competitor[],
    screenshots: screenshotTargetsJson as ScreenshotTarget[],
    pdfFormats: pdfFormatsJson as PdfFormat[],
    qrUseCases: qrUseCasesJson as QrUseCase[],
    integrations: integrationsJson as Integration[],
    bestApi: bestApiJson as BestApiEntry[],
  });
}

function integrationForPath(path: string): Integration | undefined {
  const m = path.match(/^\/integrations\/([^/]+)$/);
  if (!m) return undefined;
  return (integrationsJson as Integration[]).find((i) => i.slug === m[1]);
}

function bestApiForPath(path: string): BestApiEntry | undefined {
  const m = path.match(/^\/best-api\/([^/]+)\/([^/]+)$/);
  if (!m) return undefined;
  return (bestApiJson as BestApiEntry[]).find(
    (e) => e.utility === m[1] && e.language === m[2],
  );
}

function pdfForPath(path: string): PdfFormat | undefined {
  const m = path.match(/^\/pdf\/([^/]+)$/);
  if (!m) return undefined;
  return (pdfFormatsJson as PdfFormat[]).find((f) => f.slug === m[1]);
}

export function auditLeaderPage(
  path: string,
  bundle: SeedBundle,
  options?: { impressions?: number; clicks?: number },
): LeaderAudit {
  const pageKey = pathToPageKey(path);
  const template = pageKey?.split(":")[0] ?? null;
  const dataPointKeys = [
    ...new Set(
      bundle.dataPoints
        .filter((dp) => dp.page_key === pageKey)
        .map((dp) => dp.key),
    ),
  ];

  const gaps: string[] = [];
  if (dataPointKeys.length < 8) {
    gaps.push(`data_points:${dataPointKeys.length}/8`);
  }

  const integration = integrationForPath(path);
  const bestApi = bestApiForPath(path);
  const pdf = pdfForPath(path);
  const hasFaqs = Boolean(
    (integration?.faqs?.length ?? 0) > 0 ||
      (bestApi?.faqs?.length ?? 0) > 0 ||
      (pdf?.faqs?.length ?? 0) > 0,
  );
  if (!hasFaqs && (template === "integration" || template === "best_api" || template === "pdf")) {
    gaps.push("missing_faqs");
  }

  const usesGenericFallback = integration
    ? isGenericIntegrationQuickStart(integration.slug, integration.name, integration.category)
    : pdf
      ? isGenericPdfCodeExample(pdf.slug)
      : false;
  if (usesGenericFallback) {
    gaps.push(integration ? "generic_quick_start" : "generic_pdf_example");
  }

  return {
    path,
    template,
    pageKey,
    impressions: options?.impressions,
    clicks: options?.clicks,
    dataPointCount: dataPointKeys.length,
    dataPointKeys,
    usesGenericFallback,
    hasFaqs,
    underEnriched: gaps.length > 0,
    gaps,
  };
}

export function selectLeaderCount(total: number): number {
  return Math.min(25, Math.max(10, Math.ceil(total * 0.1)));
}

export function suggestedActions(audit: LeaderAudit): string[] {
  const actions: string[] = [];
  if (audit.gaps.includes("missing_faqs")) {
    actions.push("Add 3+ FAQs to JSON and render FAQPage schema");
  }
  if (audit.gaps.includes("generic_quick_start")) {
    actions.push("Add slug-specific integrationQuickStart override in templates.ts");
  }
  if (audit.gaps.includes("generic_pdf_example")) {
    actions.push("Add slug-specific pdfCodeExample override in templates.ts");
  }
  if (audit.gaps.some((g) => g.startsWith("data_points:"))) {
    actions.push("Ensure seed-mappers emit 8 PageDataPointRow keys; re-seed");
  }
  if (actions.length === 0) {
    actions.push("Monitor GSC; page meets enrichment floor");
  }
  return actions;
}
