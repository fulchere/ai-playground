import type { InternalLink } from "./types";
import {
  getCompetitors,
  getPdfFormats,
  getQrUseCases,
  getScreenshotTargets,
  getIntegrations,
  getBestApiEntries,
  HUB_PATHS,
} from "./data";
import {
  EDITORIAL_LINKS,
  getHubLink,
  pickSiblings,
} from "./link-graph";

export { buildLinkGraph } from "./link-graph";

export function getScreenshotLinks(slug: string): InternalLink[] {
  const targets = getScreenshotTargets();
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
  return [hub, ...siblings, ...crossCategory, ...editorial];
}

export function getComparisonLinks(slug: string): InternalLink[] {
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
  return [hub, ...siblings, ...editorial];
}

export function getPdfLinks(slug: string): InternalLink[] {
  const formats = getPdfFormats();
  const hub = getHubLink("pdf")!;
  const siblings = pickSiblings(formats, slug, 4, (f) => f.title, (f) => `/pdf/${f.slug}`);
  const editorial = EDITORIAL_LINKS.pdf ?? [];
  return [hub, ...siblings, ...editorial];
}

export function getQrLinks(slug: string): InternalLink[] {
  const cases = getQrUseCases();
  const hub = getHubLink("qr")!;
  const siblings = pickSiblings(cases, slug, 4, (q) => q.title, (q) => `/qr-codes/${q.slug}`);
  const editorial = EDITORIAL_LINKS.qr ?? [];
  return [hub, ...siblings, ...editorial];
}

export function getIntegrationLinks(slug: string): InternalLink[] {
  const items = getIntegrations();
  const hub = getHubLink("integration")!;
  const siblings = pickSiblings(items, slug, 4, (i) => i.name, (i) => `/integrations/${i.slug}`);
  return [hub, ...siblings];
}

export function getBestApiLinks(utility: string, language: string): InternalLink[] {
  const entries = getBestApiEntries();
  const slug = `${utility}-for-${language}`;
  const hub = getHubLink("best_api")!;
  const siblings = pickSiblings(entries, slug, 4, (e) => e.title, (e) => `/best-api/${e.utility}/${e.language}`);
  return [hub, ...siblings];
}

export function getAlternativeLinks(slug: string): InternalLink[] {
  const competitors = getCompetitors();
  const hub = getHubLink("alternative")!;
  const siblings = pickSiblings(
    competitors,
    slug,
    4,
    (c) => `ForgeKit vs ${c.name}`,
    (c) => `/alternatives/${c.slug}`,
  );
  return [hub, ...siblings];
}

export function buildIncomingLinkMap(): Map<string, number> {
  const counts = new Map<string, number>();

  for (const path of [...HUB_PATHS, ...getCompetitors().flatMap((c) => [`/comparisons/${c.slug}-vs-forgekit`, `/alternatives/${c.slug}`])]) {
    counts.set(path, (counts.get(path) ?? 0) + 1);
  }

  const linkFns: Array<() => InternalLink[]> = [];
  for (const t of getScreenshotTargets()) linkFns.push(() => getScreenshotLinks(t.slug));
  for (const c of getCompetitors()) {
    linkFns.push(() => getComparisonLinks(c.slug));
    linkFns.push(() => getAlternativeLinks(c.slug));
  }
  for (const f of getPdfFormats()) linkFns.push(() => getPdfLinks(f.slug));
  for (const q of getQrUseCases()) linkFns.push(() => getQrLinks(q.slug));
  for (const i of getIntegrations()) linkFns.push(() => getIntegrationLinks(i.slug));
  for (const b of getBestApiEntries()) linkFns.push(() => getBestApiLinks(b.utility, b.language));

  for (const fn of linkFns) {
    for (const link of fn()) {
      counts.set(link.href, (counts.get(link.href) ?? 0) + 1);
    }
  }

  return counts;
}
