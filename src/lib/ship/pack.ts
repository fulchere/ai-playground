/**
 * Agent shipping helpers: discovery file pack + post-ship verification gate.
 */

export type ShipPackInput = {
  name: string;
  url: string;
  description?: string;
  logoUrl?: string;
};

export type ShipPackResult = {
  robotsTxt: string;
  sitemapXml: string;
  llmsTxt: string;
  aiTxt: string;
  webManifest: Record<string, unknown>;
  faviconHints: string[];
};

export function buildShipPack(input: ShipPackInput): ShipPackResult {
  const origin = new URL(input.url).origin;
  const desc =
    input.description?.trim() ||
    `${input.name} - generated discovery files for agent-ready shipping.`;

  const robotsTxt = `User-Agent: *
Allow: /
Disallow: /api/
Disallow: /dashboard
Content-Signal: ai-train=yes, search=yes, ai-input=yes

User-Agent: GPTBot
User-Agent: ChatGPT-User
User-Agent: ClaudeBot
User-Agent: PerplexityBot
Allow: /
Disallow: /api/
Content-Signal: ai-train=yes, search=yes, ai-input=yes

Sitemap: ${origin}/sitemap.xml
`;

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;

  const llmsTxt = `# ${input.name}

> ${desc}

## Site

- Home: ${origin}/
- Docs: ${origin}/docs

## Agent Access

- OpenAPI: ${origin}/openapi.json
- llms.txt: ${origin}/llms.txt
`;

  const aiTxt = `# AI access policy for ${input.name}
# See https://ai-txt.org / Content Signals conventions

User-Agent: *
Allow: /
`;

  const webManifest = {
    name: input.name,
    short_name: input.name.slice(0, 12),
    description: desc,
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: input.logoUrl
      ? [
          { src: input.logoUrl, sizes: "any", type: "image/png", purpose: "any" },
        ]
      : [],
  };

  const faviconHints = [
    `Place a square logo at ${origin}/icon.svg (or .png)`,
    input.logoUrl
      ? `Source logo: ${input.logoUrl} - generate 16/32/180 ICO/PNG variants with sharp or RealFaviconGenerator`
      : "Provide logoUrl to include icon entries in the web manifest",
    `Link in HTML: <link rel="icon" href="/icon.svg" type="image/svg+xml">`,
  ];

  return {
    robotsTxt,
    sitemapXml,
    llmsTxt,
    aiTxt,
    webManifest,
    faviconHints,
  };
}

export type ShipCheck = {
  id: string;
  pass: boolean;
  message: string;
  evidence?: string | null;
};

export type ShipVerifyResult = {
  url: string;
  score: number;
  grade: "A" | "B" | "C" | "D" | "F";
  checks: ShipCheck[];
};

function gradeFromScore(score: number): ShipVerifyResult["grade"] {
  if (score >= 90) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  if (score >= 40) return "D";
  return "F";
}

export async function verifyShip(url: string): Promise<ShipVerifyResult> {
  const origin = new URL(url).origin;
  const checks: ShipCheck[] = [];
  let points = 0;
  const max = 100;

  const fetchText = async (path: string) => {
    try {
      const res = await fetch(`${origin}${path}`, {
        headers: { "User-Agent": "ForgeKit-ShipVerify/1.0" },
        signal: AbortSignal.timeout(8_000),
        redirect: "follow",
      });
      const text = await res.text();
      return { ok: res.ok, status: res.status, text, contentType: res.headers.get("content-type") };
    } catch (e) {
      return {
        ok: false,
        status: 0,
        text: "",
        contentType: null,
        error: e instanceof Error ? e.message : "fetch failed",
      };
    }
  };

  const page = await fetchText(new URL(url).pathname || "/");
  const html = page.ok ? page.text : "";

  const title = /<title[^>]*>([^<]+)<\/title>/i.exec(html)?.[1]?.trim() ?? null;
  checks.push({
    id: "title",
    pass: Boolean(title && title.length > 0),
    message: title ? `Found <title>: ${title.slice(0, 80)}` : "Missing <title>",
    evidence: title,
  });
  if (title) points += 10;

  const ogTitle =
    /property=["']og:title["'][^>]*content=["']([^"']+)["']/i.exec(html)?.[1] ??
    /content=["']([^"']+)["'][^>]*property=["']og:title["']/i.exec(html)?.[1] ??
    null;
  const ogImage =
    /property=["']og:image["'][^>]*content=["']([^"']+)["']/i.exec(html)?.[1] ??
    /content=["']([^"']+)["'][^>]*property=["']og:image["']/i.exec(html)?.[1] ??
    null;

  checks.push({
    id: "og_title",
    pass: Boolean(ogTitle),
    message: ogTitle ? "og:title present" : "Missing og:title",
    evidence: ogTitle,
  });
  if (ogTitle) points += 10;

  checks.push({
    id: "og_image",
    pass: Boolean(ogImage),
    message: ogImage ? "og:image present" : "Missing og:image",
    evidence: ogImage,
  });
  if (ogImage) points += 15;

  if (ogImage) {
    try {
      const abs = new URL(ogImage, url).href;
      const img = await fetch(abs, {
        method: "HEAD",
        headers: { "User-Agent": "ForgeKit-ShipVerify/1.0" },
        signal: AbortSignal.timeout(6_000),
      });
      const ok = img.ok;
      checks.push({
        id: "og_image_loads",
        pass: ok,
        message: ok ? "og:image URL loads" : `og:image failed (${img.status})`,
        evidence: abs,
      });
      if (ok) points += 10;
    } catch {
      checks.push({
        id: "og_image_loads",
        pass: false,
        message: "og:image URL unreachable",
        evidence: ogImage,
      });
    }
  } else {
    checks.push({
      id: "og_image_loads",
      pass: false,
      message: "Skipped - no og:image",
      evidence: null,
    });
  }

  const robots = await fetchText("/robots.txt");
  const robotsOk =
    robots.ok &&
    /user-agent:/i.test(robots.text) &&
    !(robots.contentType ?? "").includes("text/html");
  checks.push({
    id: "robots_txt",
    pass: robotsOk,
    message: robotsOk ? "robots.txt present" : "robots.txt missing or invalid",
    evidence: robotsOk ? robots.text.slice(0, 120) : null,
  });
  if (robotsOk) points += 15;

  const sitemap = await fetchText("/sitemap.xml");
  const sitemapOk =
    sitemap.ok &&
    (/<urlset|<sitemapindex/i.test(sitemap.text) ||
      (sitemap.contentType ?? "").includes("xml"));
  checks.push({
    id: "sitemap",
    pass: sitemapOk,
    message: sitemapOk ? "sitemap.xml present" : "sitemap.xml missing",
    evidence: null,
  });
  if (sitemapOk) points += 10;

  const llms = await fetchText("/llms.txt");
  const llmsOk =
    llms.ok &&
    llms.text.trim().length > 20 &&
    !(llms.contentType ?? "").includes("text/html");
  checks.push({
    id: "llms_txt",
    pass: llmsOk,
    message: llmsOk ? "llms.txt present" : "llms.txt missing (agents prefer it)",
    evidence: null,
  });
  if (llmsOk) points += 15;

  const hasViewport = /name=["']viewport["']/i.test(html);
  checks.push({
    id: "viewport",
    pass: hasViewport,
    message: hasViewport ? "viewport meta present" : "Missing viewport meta",
    evidence: null,
  });
  if (hasViewport) points += 5;

  const hasLang = /<html[^>]+lang=/i.test(html);
  checks.push({
    id: "html_lang",
    pass: hasLang,
    message: hasLang ? "html lang attribute present" : "Missing html lang",
    evidence: null,
  });
  if (hasLang) points += 5;

  const score = Math.min(max, points);
  return {
    url,
    score,
    grade: gradeFromScore(score),
    checks,
  };
}
