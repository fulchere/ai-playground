import competitors from "../../../data/pseo/competitors.json";
import pdfFormats from "../../../data/pseo/pdf-formats.json";
import qrUseCases from "../../../data/pseo/qr-use-cases.json";
import integrations from "../../../data/pseo/integrations.json";
import bestApiMatrix from "../../../data/pseo/best-api-matrix.json";
import screenshotTargets from "../../../data/pseo/screenshot-targets.json";
import { hasRealShotAsset } from "./shot-assets";
import type {
  BestApiEntry,
  Competitor,
  Integration,
  PdfFormat,
  QrUseCase,
  ScreenshotTarget,
} from "./types";

export function getCompetitors(): Competitor[] {
  return competitors as Competitor[];
}

export function getCompetitor(slug: string): Competitor | undefined {
  return getCompetitors().find((c) => c.slug === slug);
}

export function getPdfFormats(): PdfFormat[] {
  return pdfFormats as PdfFormat[];
}

export function getPdfFormat(slug: string): PdfFormat | undefined {
  return getPdfFormats().find((f) => f.slug === slug);
}

export function getQrUseCases(limit?: number): QrUseCase[] {
  const all = qrUseCases as QrUseCase[];
  return limit ? all.slice(0, limit) : all;
}

export function getQrUseCase(slug: string): QrUseCase | undefined {
  return getQrUseCases().find((q) => q.slug === slug);
}

export function getIntegrations(limit?: number): Integration[] {
  const all = integrations as Integration[];
  return limit ? all.slice(0, limit) : all;
}

export function getIntegration(slug: string): Integration | undefined {
  return getIntegrations().find((i) => i.slug === slug);
}

export function getBestApiEntries(limit?: number): BestApiEntry[] {
  const all = bestApiMatrix as BestApiEntry[];
  return limit ? all.slice(0, limit) : all;
}

export function getBestApiEntry(utility: string, language: string): BestApiEntry | undefined {
  return getBestApiEntries().find((e) => e.utility === utility && e.language === language);
}

export function getScreenshotTargets(limit?: number): ScreenshotTarget[] {
  const all = screenshotTargets as ScreenshotTarget[];
  return limit ? all.slice(0, limit) : all;
}

export function getScreenshotTarget(slug: string): ScreenshotTarget | undefined {
  return getScreenshotTargets().find((s) => s.slug === slug);
}

export function getScreenshotTargetsByCategory(category: string, limit?: number): ScreenshotTarget[] {
  const filtered = getScreenshotTargets().filter((s) => s.category === category);
  return limit ? filtered.slice(0, limit) : filtered;
}

/** Head segment only — seeded shot assets when available, else corpus order (sitemap head parity). */
export function getScreenshotHeadTargets(limit?: number): ScreenshotTarget[] {
  const withAssets = getScreenshotTargets().filter((s) => hasRealShotAsset(s.slug));
  const pool = withAssets.length > 0 ? withAssets : getScreenshotTargets();
  return limit ? pool.slice(0, limit) : pool;
}

export function getScreenshotHeadTargetsByCategory(category: string, limit?: number): ScreenshotTarget[] {
  const filtered = getScreenshotHeadTargets().filter((s) => s.category === category);
  return limit ? filtered.slice(0, limit) : filtered;
}

export function getAllPublishedSlugs(): Array<{ template: string; slug: string; path: string; contentHash?: string }> {
  const entries: Array<{ template: string; slug: string; path: string; contentHash?: string }> = [];

  for (const c of getCompetitors()) {
    entries.push({ template: "comparison", slug: c.slug, path: `/comparisons/${c.slug}-vs-forgekit` });
    entries.push({ template: "alternative", slug: c.slug, path: `/alternatives/${c.slug}` });
  }
  for (const f of getPdfFormats()) {
    entries.push({ template: "pdf", slug: f.slug, path: `/pdf/${f.slug}` });
  }
  for (const q of getQrUseCases()) {
    entries.push({ template: "qr", slug: q.slug, path: `/qr-codes/${q.slug}` });
  }
  for (const s of getScreenshotTargets()) {
    entries.push({ template: "screenshot", slug: s.slug, path: `/screenshots/${s.slug}` });
  }
  for (const i of getIntegrations()) {
    entries.push({ template: "integration", slug: i.slug, path: `/integrations/${i.slug}` });
  }
  for (const b of getBestApiEntries()) {
    entries.push({ template: "best_api", slug: b.slug, path: `/best-api/${b.utility}/${b.language}` });
  }

  return entries;
}

/** Three-way comparison pairs for high-volume competitor combos */
export const THREE_WAY_COMPARISONS = [
  { a: "puppeteer", b: "playwright" },
  { a: "puppeteer", b: "browserless" },
  { a: "screenshotone", b: "urlbox" },
  { a: "pdfshift", b: "html2pdf" },
  { a: "apiflash", b: "screenshotone" },
];

export const HUB_PATHS = [
  "/screenshots",
  "/pdf",
  "/qr-codes",
  "/comparisons",
  "/alternatives",
  "/integrations",
  "/best-api",
  "/workflows",
];

export const STATIC_PATHS = [
  "/",
  "/docs",
  "/privacy",
  "/terms",
  "/tools/screenshot",
  "/tools/pdf",
  "/tools/og",
  "/tools/qr",
  "/tools/link-preview",
  "/tools/json-validator",
  "/benchmarks/screenshot-api",
  "/benchmarks/methodology",
];
