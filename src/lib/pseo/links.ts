import {
  getCompetitors,
  getPdfFormats,
  getQrUseCases,
  getScreenshotHeadTargets,
  getScreenshotTargets,
  getIntegrations,
  getBestApiEntries,
  HUB_PATHS,
  STATIC_PATHS,
  getAllPublishedSlugs,
} from "./data";
import {
  EDITORIAL_LINKS,
  getHubLink,
  pickSiblings,
} from "./link-graph";
import { getCommercialDiscoveryPaths } from "./commercial-discovery";
import { filterPublishedLinks } from "./page-status";
import { WORKFLOW_TEMPLATES } from "./templates";
import type { InternalLink } from "./types";

/** Hub paths linked from sitewide footer (SiteFooter Guides column). */
const FOOTER_HUB_PATHS = [
  "/screenshots",
  "/pdf",
  "/qr-codes",
  "/comparisons",
  "/alternatives",
  "/integrations",
  "/best-api",
  "/workflows",
] as const;

export { buildLinkGraph } from "./link-graph";

function crossPdfLinks(count = 2): InternalLink[] {
  return getPdfFormats()
    .slice(0, count)
    .map((f) => ({
      href: `/pdf/${f.slug}`,
      title: f.title,
      anchorText: `Convert ${f.format} to PDF`,
      type: "cross_category" as const,
    }));
}

function crossScreenshotLinks(count = 2): InternalLink[] {
  return getScreenshotHeadTargets(count).map((t) => ({
      href: `/screenshots/${t.slug}`,
      title: `${t.name} Screenshot`,
      anchorText: `${t.name} screenshot example`,
      type: "cross_category" as const,
    }));
}

function crossComparisonLinks(count = 2): InternalLink[] {
  return getCompetitors()
    .slice(0, count)
    .map((c) => ({
      href: `/comparisons/${c.slug}-vs-forgekit`,
      title: `${c.name} vs ForgeKit`,
      anchorText: `Compare ${c.name}`,
      type: "cross_category" as const,
    }));
}

function crossIntegrationLinks(count = 2): InternalLink[] {
  return getIntegrations()
    .slice(0, count)
    .map((i) => ({
      href: `/integrations/${i.slug}`,
      title: i.name,
      anchorText: `${i.name} integration guide`,
      type: "cross_category" as const,
    }));
}

function crossBestApiLinks(count = 2): InternalLink[] {
  return getBestApiEntries()
    .slice(0, count)
    .map((e) => ({
      href: `/best-api/${e.utility}/${e.language}`,
      title: e.title,
      anchorText: e.title,
      type: "cross_category" as const,
    }));
}

export async function getScreenshotLinks(slug: string): Promise<InternalLink[]> {
  const targets = getScreenshotHeadTargets();
  const hub = getHubLink("screenshot")!;
  const siblings = pickSiblings(targets, slug, 4, (t) => `${t.name} Screenshot`, (t) => `/screenshots/${t.slug}`);
  const crossCategory = getPdfFormats()
    .slice(0, 2)
    .map((f) => ({
      href: `/pdf/${f.slug}`,
      title: f.title,
      anchorText: `Convert ${f.format} to PDF`,
      type: "cross_category" as const,
    }));
  const editorial = EDITORIAL_LINKS.screenshot ?? [];
  return filterPublishedLinks([hub, ...siblings, ...crossCategory, ...editorial]);
}

export async function getComparisonLinks(slug: string): Promise<InternalLink[]> {
  const competitors = getCompetitors();
  const hub = getHubLink("comparison")!;
  const siblings = pickSiblings(
    competitors,
    slug,
    5,
    (c) => `${c.name} vs ForgeKit`,
    (c) => `/comparisons/${c.slug}-vs-forgekit`,
  );
  const editorial = EDITORIAL_LINKS.comparison ?? [];
  return filterPublishedLinks([hub, ...siblings, ...crossPdfLinks(2), ...crossBestApiLinks(1), ...crossComparisonLinks(4), ...crossIntegrationLinks(2), ...editorial]);
}

export async function getPdfLinks(slug: string): Promise<InternalLink[]> {
  const formats = getPdfFormats();
  const hub = getHubLink("pdf")!;
  const siblings = pickSiblings(formats, slug, 6, (f) => f.title, (f) => `/pdf/${f.slug}`);
  const editorial = EDITORIAL_LINKS.pdf ?? [];
  return filterPublishedLinks([hub, ...siblings, ...crossScreenshotLinks(2), ...crossComparisonLinks(1), ...editorial]);
}

export async function getQrLinks(slug: string): Promise<InternalLink[]> {
  const cases = getQrUseCases();
  const hub = getHubLink("qr")!;
  const siblings = pickSiblings(cases, slug, 4, (q) => q.title, (q) => `/qr-codes/${q.slug}`);
  const editorial = EDITORIAL_LINKS.qr ?? [];
  return filterPublishedLinks([hub, ...siblings, ...crossPdfLinks(1), ...crossScreenshotLinks(1), ...editorial]);
}

export async function getIntegrationLinks(slug: string): Promise<InternalLink[]> {
  const items = getIntegrations();
  const hub = getHubLink("integration")!;
  const siblings = pickSiblings(items, slug, 6, (i) => i.name, (i) => `/integrations/${i.slug}`);
  const editorial = EDITORIAL_LINKS.integration ?? [];
  return filterPublishedLinks([hub, ...siblings, ...crossComparisonLinks(4), ...crossBestApiLinks(1), ...editorial]);
}

export async function getBestApiLinks(utility: string, language: string): Promise<InternalLink[]> {
  const entries = getBestApiEntries();
  const slug = `${utility}-for-${language}`;
  const hub = getHubLink("best_api")!;
  const siblings = pickSiblings(entries, slug, 6, (e) => e.title, (e) => `/best-api/${e.utility}/${e.language}`);
  const editorial = EDITORIAL_LINKS.best_api ?? [];
  const cross = [...crossComparisonLinks(2), ...crossPdfLinks(1), ...crossIntegrationLinks(2)];
  return filterPublishedLinks([hub, ...siblings, ...cross, ...editorial]);
}

export async function getAlternativeLinks(slug: string): Promise<InternalLink[]> {
  const competitors = getCompetitors();
  const hub = getHubLink("alternative")!;
  const current = competitors.find((c) => c.slug === slug);
  const siblings = pickSiblings(
    competitors,
    slug,
    6,
    (c) => `${c.name} alternative`,
    (c) => `/alternatives/${c.slug}`,
  );
  const editorial = [
    ...(EDITORIAL_LINKS.alternative ?? []),
    {
      href: `/comparisons/${slug}-vs-forgekit`,
      title: `${current?.name ?? slug} vs ForgeKit`,
      anchorText: `Compare ${current?.name ?? slug} vs ForgeKit`,
      type: "editorial" as const,
    },
  ];
  return filterPublishedLinks([hub, ...siblings, ...crossComparisonLinks(1), ...crossPdfLinks(1), ...editorial]);
}

export async function getWorkflowLinks(slug: string): Promise<InternalLink[]> {
  const hub = getHubLink("workflow")!;
  const siblings = pickSiblings(
    WORKFLOW_TEMPLATES,
    slug,
    3,
    (w) => w.title,
    (w) => `/workflows/${w.slug}`,
  );
  const cross = [
    { href: "/integrations", title: "Integrations", anchorText: "Integration guides", type: "editorial" as const },
    { href: "/docs", title: "Docs", anchorText: "API documentation", type: "editorial" as const },
    { href: "/signup?ref=workflow", title: "Sign Up", anchorText: "Get API key", type: "editorial" as const },
  ];
  return filterPublishedLinks([hub, ...siblings, ...cross]);
}

export async function buildIncomingLinkMap(): Promise<Map<string, number>> {
  const counts = new Map<string, number>();

  const inc = (path: string, n = 1) => counts.set(path, (counts.get(path) ?? 0) + n);

  for (const path of [...HUB_PATHS, ...getCompetitors().flatMap((c) => [`/comparisons/${c.slug}-vs-forgekit`, `/alternatives/${c.slug}`]), ...WORKFLOW_TEMPLATES.map((w) => `/workflows/${w.slug}`)]) {
    inc(path);
  }

  const linkFns: Array<() => Promise<InternalLink[]>> = [];
  for (const t of getScreenshotTargets()) linkFns.push(() => getScreenshotLinks(t.slug));
  for (const c of getCompetitors()) {
    linkFns.push(() => getComparisonLinks(c.slug));
    linkFns.push(() => getAlternativeLinks(c.slug));
  }
  for (const f of getPdfFormats()) linkFns.push(() => getPdfLinks(f.slug));
  for (const q of getQrUseCases()) linkFns.push(() => getQrLinks(q.slug));
  for (const i of getIntegrations()) linkFns.push(() => getIntegrationLinks(i.slug));
  for (const b of getBestApiEntries()) linkFns.push(() => getBestApiLinks(b.utility, b.language));
  for (const w of WORKFLOW_TEMPLATES) linkFns.push(() => getWorkflowLinks(w.slug));

  for (const fn of linkFns) {
    for (const link of await fn()) {
      inc(link.href);
    }
  }

  const pagesWithFooter = getAllPublishedSlugs().length + STATIC_PATHS.length;
  for (const path of FOOTER_HUB_PATHS) {
    inc(path, pagesWithFooter);
  }

  for (const path of getCommercialDiscoveryPaths()) {
    inc(path, 2);
  }

  return counts;
}
