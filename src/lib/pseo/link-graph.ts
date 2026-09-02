import type { InternalLink } from "./types";

export const EDITORIAL_LINKS: Record<string, InternalLink[]> = {
  screenshot: [
    { href: "/docs", title: "API Documentation", anchorText: "Screenshot API docs", type: "editorial" },
    { href: "/tools/screenshot", title: "Screenshot Tool", anchorText: "Try the live screenshot tool", type: "editorial" },
  ],
  pdf: [
    { href: "/docs", title: "PDF API Docs", anchorText: "PDF conversion documentation", type: "editorial" },
    { href: "/tools/pdf", title: "PDF Tool", anchorText: "Convert to PDF now", type: "editorial" },
  ],
  qr: [
    { href: "/tools/qr", title: "QR Generator", anchorText: "Generate QR codes free", type: "editorial" },
    { href: "/docs", title: "API Documentation", anchorText: "QR API docs", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  comparison: [
    { href: "/comparisons", title: "All Comparisons", anchorText: "Browse all API comparisons", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  alternative: [
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
    { href: "/docs", title: "API Documentation", anchorText: "API documentation", type: "editorial" },
  ],
  integration: [
    { href: "/docs", title: "API Documentation", anchorText: "API documentation", type: "editorial" },
    { href: "/docs", title: "MCP Setup", anchorText: "MCP server setup", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
  ],
  best_api: [
    { href: "/docs", title: "API Documentation", anchorText: "API documentation", type: "editorial" },
    { href: "/signup", title: "Sign Up", anchorText: "Get API key", type: "editorial" },
    { href: "/comparisons", title: "All Comparisons", anchorText: "Browse API comparisons", type: "editorial" },
  ],
};

export const HUB_MAP: Record<string, { href: string; title: string }> = {
  screenshot: { href: "/screenshots", title: "Website Screenshots" },
  pdf: { href: "/pdf", title: "PDF Conversion" },
  qr: { href: "/qr-codes", title: "QR Code Generator" },
  comparison: { href: "/comparisons", title: "API Comparisons" },
  alternative: { href: "/alternatives", title: "ForgeKit Alternatives" },
  integration: { href: "/integrations", title: "Integrations" },
  best_api: { href: "/best-api", title: "Best API Guides" },
  workflow: { href: "/workflows", title: "Workflows" },
};

export function jaccardSimilarity(a: string[], b: string[]): number {
  const setA = new Set(a);
  const setB = new Set(b);
  const intersection = [...setA].filter((x) => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

export function pickSiblings<T extends { slug: string; tags?: string[]; category?: string; title?: string; name?: string }>(
  items: T[],
  currentSlug: string,
  count: number,
  getTitle: (item: T) => string,
  getHref: (item: T) => string,
): InternalLink[] {
  const currentIdx = items.findIndex((i) => i.slug === currentSlug);
  const current = items[currentIdx];
  if (!current) return [];

  const scored = items
    .filter((i) => i.slug !== currentSlug)
    .map((item) => ({
      item,
      score: jaccardSimilarity(current.tags ?? [current.category ?? ""], item.tags ?? [item.category ?? ""]),
    }))
    .sort((a, b) => b.score - a.score);

  const jaccardSlots = Math.max(1, Math.floor(count / 2));
  const ringSlots = count - jaccardSlots;

  const picked: T[] = [];
  const used = new Set<string>([currentSlug]);

  for (const { item } of scored) {
    if (picked.length >= jaccardSlots) break;
    if (used.has(item.slug)) continue;
    picked.push(item);
    used.add(item.slug);
  }

  if (currentIdx >= 0) {
    for (let offset = 1; picked.length < count && offset < items.length; offset++) {
      const item = items[(currentIdx + offset) % items.length];
      if (used.has(item.slug)) continue;
      picked.push(item);
      used.add(item.slug);
      if (picked.length >= jaccardSlots + ringSlots) break;
    }
  }

  for (const { item } of scored) {
    if (picked.length >= count) break;
    if (used.has(item.slug)) continue;
    picked.push(item);
    used.add(item.slug);
  }

  const anchors = ["Compare", "See also", "Related", "Explore", "View"];

  return picked.slice(0, count).map((item, i) => ({
    href: getHref(item),
    title: getTitle(item),
    anchorText: `${anchors[i % anchors.length]}: ${getTitle(item)}`,
    type: "sibling" as const,
  }));
}

export function getHubLink(template: string): InternalLink | null {
  const hub = HUB_MAP[template];
  if (!hub) return null;
  return { href: hub.href, title: hub.title, anchorText: hub.title, type: "hub" };
}

export type LinkGraphEntry = {
  sourceKey: string;
  targetPath: string;
  linkType: InternalLink["type"];
  anchorText: string;
};

export type LinkGraphInput = {
  competitors: Array<{ slug: string; name: string; category: string; tags?: string[] }>;
  screenshots: Array<{ slug: string; name: string; category: string; tags: string[]; domain: string }>;
  pdfFormats: Array<{ slug: string; title: string; format: string; tags: string[] }>;
  qrUseCases: Array<{ slug: string; title: string; category: string; tags: string[] }>;
  integrations: Array<{ slug: string; name: string; category: string; tags: string[] }>;
  bestApi: Array<{ slug: string; title: string; utility: string; language: string; tags: string[] }>;
  workflows: Array<{ slug: string; title: string; tool: string }>;
};

function pushLinks(entries: LinkGraphEntry[], sourceKey: string, links: InternalLink[]) {
  for (const link of links) {
    entries.push({
      sourceKey,
      targetPath: link.href,
      linkType: link.type,
      anchorText: link.anchorText,
    });
  }
}

/** Build full outbound link graph keyed by pageRowToKey format */
export function buildLinkGraph(input: LinkGraphInput): LinkGraphEntry[] {
  const entries: LinkGraphEntry[] = [];

  for (const t of input.screenshots) {
    const hub = getHubLink("screenshot")!;
    const siblings = pickSiblings(input.screenshots, t.slug, 4, (s) => `${s.name} Screenshot`, (s) => `/screenshots/${s.slug}`);
    const cross = input.pdfFormats.slice(0, 2).map((f) => ({
      href: `/pdf/${f.slug}`,
      title: f.title,
      anchorText: `Convert ${f.format} to PDF`,
      type: "cross_category" as const,
    }));
    pushLinks(entries, `screenshot:${t.slug}`, [hub, ...siblings, ...cross, ...(EDITORIAL_LINKS.screenshot ?? [])]);
  }

  for (const c of input.competitors) {
    const hub = getHubLink("comparison")!;
    const siblings = pickSiblings(input.competitors, c.slug, 5, (x) => `${x.name} vs ForgeKit`, (x) => `/comparisons/${x.slug}-vs-forgekit`);
    pushLinks(entries, `comparison:${c.slug}`, [hub, ...siblings, ...(EDITORIAL_LINKS.comparison ?? [])]);
    pushLinks(entries, `comparison:${c.slug}`, [{ href: `/alternatives/${c.slug}`, title: `Alternative`, anchorText: `View ${c.name} alternative guide`, type: "editorial" }]);

    const altHub = getHubLink("alternative")!;
    const altSiblings = pickSiblings(input.competitors, c.slug, 4, (x) => `${x.name} alternative`, (x) => `/alternatives/${x.slug}`);
    pushLinks(entries, `alternative:${c.slug}`, [
      altHub,
      ...altSiblings,
      ...(EDITORIAL_LINKS.alternative ?? []),
      {
        href: `/comparisons/${c.slug}-vs-forgekit`,
        title: `${c.name} vs ForgeKit`,
        anchorText: `Compare ${c.name} vs ForgeKit`,
        type: "editorial",
      },
    ]);
  }

  for (const f of input.pdfFormats) {
    const hub = getHubLink("pdf")!;
    const siblings = pickSiblings(input.pdfFormats, f.slug, 4, (x) => x.title, (x) => `/pdf/${x.slug}`);
    pushLinks(entries, `pdf:${f.slug}`, [hub, ...siblings, ...(EDITORIAL_LINKS.pdf ?? [])]);
  }

  for (const q of input.qrUseCases) {
    const hub = getHubLink("qr")!;
    const siblings = pickSiblings(input.qrUseCases, q.slug, 4, (x) => x.title, (x) => `/qr-codes/${x.slug}`);
    pushLinks(entries, `qr:${q.slug}`, [hub, ...siblings, ...(EDITORIAL_LINKS.qr ?? [])]);
  }

  for (const i of input.integrations) {
    const hub = getHubLink("integration")!;
    const siblings = pickSiblings(input.integrations, i.slug, 4, (x) => x.name, (x) => `/integrations/${x.slug}`);
    pushLinks(entries, `integration:${i.slug}`, [hub, ...siblings]);
  }

  for (const e of input.bestApi) {
    const hub = getHubLink("best_api")!;
    const siblings = pickSiblings(input.bestApi, e.slug, 4, (x) => x.title, (x) => `/best-api/${x.utility}/${x.language}`);
    pushLinks(entries, `best_api:${e.slug}`, [hub, ...siblings]);
  }

  for (const w of input.workflows) {
    const hub = getHubLink("workflow")!;
    const siblings = pickSiblings(input.workflows, w.slug, 3, (x) => x.title, (x) => `/workflows/${x.slug}`);
    pushLinks(entries, `workflow:${w.slug}`, [hub, ...siblings]);
  }

  return entries;
}
