/** Map DB template names to URL path prefixes on useforgekit.dev */
export const TEMPLATE_PATH_PREFIX: Record<string, string> = {
  screenshot: "/screenshots/",
  comparison: "/comparisons/",
  alternative: "/alternatives/",
  pdf: "/pdf/",
  qr: "/qr-codes/",
  integration: "/integrations/",
  best_api: "/best-api/",
};

export const COMMERCIAL_TEMPLATES = new Set(["comparison", "alternative"]);

export function templateFromPageUrl(pageUrl: string): string | null {
  let pathname: string;
  try {
    pathname = new URL(pageUrl).pathname;
  } catch {
    return null;
  }
  for (const [template, prefix] of Object.entries(TEMPLATE_PATH_PREFIX)) {
    if (pathname.startsWith(prefix)) return template;
  }
  return null;
}

export function formatIndexRate(indexed: number, published: number): number | null {
  if (published <= 0) return null;
  return Math.round((indexed / published) * 1000) / 1000;
}
