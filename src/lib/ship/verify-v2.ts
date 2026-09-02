/**
 * Ship-verify v2 — 6-category, site-type-aware rubric (100 pts).
 * v1 (/api/v1/ship-verify) is frozen; this ships at /api/v2/ship-verify.
 */

import { fetchCruxOriginSummary } from "@/lib/gsc/crux";
import { safeFetch } from "@/lib/ssrf";
import type { ShipCheck } from "@/lib/ship/pack";

export type ShipVerifyV2Category = {
  id: string;
  label: string;
  maxPoints: number;
  earned: number;
  excluded: boolean;
  checks: ShipCheck[];
};

export type ShipVerifyV2Result = {
  url: string;
  score: number;
  maxScore: number;
  grade: "A" | "B" | "C" | "D" | "F";
  siteType: "app" | "content" | "hybrid";
  categories: ShipVerifyV2Category[];
  version: 2;
};

function gradeFromScore(score: number, max: number): ShipVerifyV2Result["grade"] {
  const pct = max > 0 ? (score / max) * 100 : 0;
  if (pct >= 90) return "A";
  if (pct >= 75) return "B";
  if (pct >= 60) return "C";
  if (pct >= 40) return "D";
  return "F";
}

function validateLlmsTxtV2(text: string): { pass: boolean; message: string } {
  const trimmed = text.trim();
  if (trimmed.length < 20) {
    return { pass: false, message: "llms.txt too short" };
  }
  const hasTitle = /^#\s+\S/m.test(trimmed);
  const hasBlockquote = /^>\s+\S/m.test(trimmed);
  const hasSection = /^##\s+\S/m.test(trimmed);
  const hasList = /^-\s+\S/m.test(trimmed);
  const valid = hasTitle && hasBlockquote && hasSection && hasList;
  return {
    pass: valid,
    message: valid
      ? "llms.txt v2 structure (title, summary, sections, links)"
      : "llms.txt missing v2 structure (need # title, > summary, ## section, - links)",
  };
}

async function fetchText(url: string) {
  try {
    const res = await safeFetch(url, {
      headers: { "User-Agent": "ForgeKit-ShipVerify/2.0" },
      timeoutMs: 8_000,
    });
    return {
      ok: res.ok,
      status: res.status,
      text: await res.text(),
      headers: res.headers,
    };
  } catch (e) {
    return {
      ok: false,
      status: 0,
      text: "",
      headers: new Headers(),
      error: e instanceof Error ? e.message : "fetch failed",
    };
  }
}

export async function verifyShipV2(url: string): Promise<ShipVerifyV2Result> {
  const parsed = new URL(url);
  const origin = parsed.origin;
  const pagePath = parsed.pathname || "/";

  const [page, robots, sitemap, llms, openapi, wellKnown] = await Promise.allSettled([
    fetchText(url),
    fetchText(`${origin}/robots.txt`),
    fetchText(`${origin}/sitemap.xml`),
    fetchText(`${origin}/llms.txt`),
    fetchText(`${origin}/openapi.json`),
    fetchText(`${origin}/.well-known/ai-plugin.json`),
  ]);

  const pageRes = page.status === "fulfilled" ? page.value : null;
  const html = pageRes?.ok ? pageRes.text : "";
  const responseHeaders = pageRes?.headers ?? new Headers();

  const hasOpenApi =
    openapi.status === "fulfilled" && openapi.value.ok && openapi.value.text.includes("{");
  const hasWellKnown =
    wellKnown.status === "fulfilled" && wellKnown.value.ok;
  const siteType: ShipVerifyV2Result["siteType"] =
    hasOpenApi || hasWellKnown ? "app" : "content";

  const categories: ShipVerifyV2Category[] = [];

  // Discovery (25)
  const discoveryChecks: ShipCheck[] = [];
  let discoveryPts = 0;
  const httpsOk = parsed.protocol === "https:";
  discoveryChecks.push({
    id: "https",
    pass: httpsOk,
    message: httpsOk ? "HTTPS" : "Site not served over HTTPS",
  });
  if (httpsOk) discoveryPts += 5;

  const canonical =
    /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i.exec(html)?.[1] ??
    /<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i.exec(html)?.[1] ??
    null;
  discoveryChecks.push({
    id: "canonical",
    pass: Boolean(canonical),
    message: canonical ? "Canonical link present" : "Missing canonical link",
    evidence: canonical,
  });
  if (canonical) discoveryPts += 5;

  const robotsRes = robots.status === "fulfilled" ? robots.value : null;
  const robotsOk =
    Boolean(robotsRes?.ok) &&
    /user-agent:/i.test(robotsRes?.text ?? "") &&
    !(robotsRes?.headers.get("content-type") ?? "").includes("text/html");
  discoveryChecks.push({
    id: "robots_txt",
    pass: robotsOk,
    message: robotsOk ? "robots.txt valid" : "robots.txt missing or invalid",
  });
  if (robotsOk) discoveryPts += 5;

  const sitemapRes = sitemap.status === "fulfilled" ? sitemap.value : null;
  const sitemapOk =
    Boolean(sitemapRes?.ok) &&
    (/<urlset|<sitemapindex/i.test(sitemapRes?.text ?? "") ||
      (sitemapRes?.headers.get("content-type") ?? "").includes("xml"));
  discoveryChecks.push({
    id: "sitemap",
    pass: sitemapOk,
    message: sitemapOk ? "sitemap.xml present" : "sitemap.xml missing",
  });
  if (sitemapOk) discoveryPts += 5;

  const lastmodPlausible =
    sitemapOk && /<lastmod>\d{4}-\d{2}-\d{2}/i.test(sitemapRes?.text ?? "");
  discoveryChecks.push({
    id: "sitemap_lastmod",
    pass: lastmodPlausible,
    message: lastmodPlausible
      ? "sitemap lastmod dates present"
      : "sitemap missing plausible lastmod",
  });
  if (lastmodPlausible) discoveryPts += 5;

  categories.push({
    id: "discovery",
    label: "Discovery",
    maxPoints: 25,
    earned: discoveryPts,
    excluded: false,
    checks: discoveryChecks,
  });

  // On-page SEO (20)
  const seoChecks: ShipCheck[] = [];
  let seoPts = 0;
  const title = /<title[^>]*>([^<]+)<\/title>/i.exec(html)?.[1]?.trim() ?? null;
  seoChecks.push({
    id: "title",
    pass: Boolean(title),
    message: title ? `Title: ${title.slice(0, 80)}` : "Missing <title>",
    evidence: title,
  });
  if (title) seoPts += 8;

  const metaDesc =
    /name=["']description["'][^>]*content=["']([^"']+)["']/i.exec(html)?.[1] ??
    /content=["']([^"']+)["'][^>]*name=["']description["']/i.exec(html)?.[1] ??
    null;
  seoChecks.push({
    id: "meta_description",
    pass: Boolean(metaDesc && metaDesc.length >= 50),
    message: metaDesc ? "Meta description present" : "Missing meta description",
    evidence: metaDesc?.slice(0, 120) ?? null,
  });
  if (metaDesc && metaDesc.length >= 50) seoPts += 6;

  const hasLang = /<html[^>]+lang=/i.test(html);
  seoChecks.push({
    id: "html_lang",
    pass: hasLang,
    message: hasLang ? "html lang attribute" : "Missing html lang",
  });
  if (hasLang) seoPts += 3;

  const hasViewport = /name=["']viewport["']/i.test(html);
  seoChecks.push({
    id: "viewport",
    pass: hasViewport,
    message: hasViewport ? "viewport meta" : "Missing viewport meta",
  });
  if (hasViewport) seoPts += 3;

  categories.push({
    id: "on_page_seo",
    label: "On-page SEO",
    maxPoints: 20,
    earned: seoPts,
    excluded: false,
    checks: seoChecks,
  });

  // Social preview (10)
  const socialChecks: ShipCheck[] = [];
  let socialPts = 0;
  const ogTitle =
    /property=["']og:title["'][^>]*content=["']([^"']+)["']/i.exec(html)?.[1] ?? null;
  const ogImage =
    /property=["']og:image["'][^>]*content=["']([^"']+)["']/i.exec(html)?.[1] ?? null;
  socialChecks.push({
    id: "og_title",
    pass: Boolean(ogTitle),
    message: ogTitle ? "og:title present" : "Missing og:title",
    evidence: ogTitle,
  });
  if (ogTitle) socialPts += 5;
  socialChecks.push({
    id: "og_image",
    pass: Boolean(ogImage),
    message: ogImage ? "og:image present" : "Missing og:image",
    evidence: ogImage,
  });
  if (ogImage) socialPts += 5;

  categories.push({
    id: "social_preview",
    label: "Social preview",
    maxPoints: 10,
    earned: socialPts,
    excluded: false,
    checks: socialChecks,
  });

  // Structured data (20)
  const structChecks: ShipCheck[] = [];
  let structPts = 0;
  const jsonLd = html.match(
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
  );
  let jsonLdValid = false;
  if (jsonLd?.length) {
    for (const block of jsonLd) {
      const inner = block.replace(/<script[^>]*>|<\/script>/gi, "").trim();
      try {
        JSON.parse(inner);
        jsonLdValid = true;
        break;
      } catch {
        /* try next */
      }
    }
  }
  structChecks.push({
    id: "json_ld",
    pass: jsonLdValid,
    message: jsonLdValid ? "Valid JSON-LD found" : "No valid JSON-LD",
  });
  if (jsonLdValid) structPts += 10;

  const llmsRes = llms.status === "fulfilled" ? llms.value : null;
  const llmsValidation = validateLlmsTxtV2(llmsRes?.ok ? llmsRes.text : "");
  structChecks.push({
    id: "llms_txt_v2",
    pass: llmsValidation.pass,
    message: llmsValidation.message,
  });
  if (llmsValidation.pass) structPts += 10;

  categories.push({
    id: "structured_data",
    label: "Structured data",
    maxPoints: 20,
    earned: structPts,
    excluded: false,
    checks: structChecks,
  });

  // Agent surface (15) — excluded for content-only sites
  const agentExcluded = siteType === "content";
  const agentChecks: ShipCheck[] = [];
  let agentPts = 0;
  agentChecks.push({
    id: "openapi",
    pass: hasOpenApi,
    message: hasOpenApi ? "openapi.json reachable" : "No OpenAPI at /openapi.json",
  });
  if (hasOpenApi) agentPts += 8;
  agentChecks.push({
    id: "well_known_agent",
    pass: hasWellKnown,
    message: hasWellKnown
      ? ".well-known agent surface present"
      : "No .well-known agent manifest",
  });
  if (hasWellKnown) agentPts += 7;

  categories.push({
    id: "agent_surface",
    label: "Agent surface",
    maxPoints: 15,
    earned: agentExcluded ? 0 : agentPts,
    excluded: agentExcluded,
    checks: agentChecks,
  });

  // Trust & perf (10) — CrUX excluded when no data
  const trustChecks: ShipCheck[] = [];
  let trustPts = 0;
  const hsts = responseHeaders.get("strict-transport-security");
  trustChecks.push({
    id: "hsts",
    pass: Boolean(hsts),
    message: hsts ? "HSTS header present" : "Missing Strict-Transport-Security",
  });
  if (hsts) trustPts += 3;

  const csp = responseHeaders.get("content-security-policy");
  trustChecks.push({
    id: "csp",
    pass: Boolean(csp),
    message: csp ? "CSP header present" : "No Content-Security-Policy (optional)",
  });
  if (csp) trustPts += 2;

  const crux = await fetchCruxOriginSummary(origin);
  const cruxExcluded = crux.status === "no-data" || crux.status === "no-key";
  const cruxGood =
    crux.status === "ok" &&
    crux.metrics.some((m) => m.rating === "good" || m.rating === "needs-improvement");
  trustChecks.push({
    id: "crux",
    pass: cruxGood,
    message:
      crux.status === "ok"
        ? `CrUX: ${crux.metrics.map((m) => `${m.label} ${m.rating}`).join(", ")}`
        : cruxExcluded
          ? "CrUX: no field data (excluded from score)"
          : `CrUX: ${crux.error ?? crux.status}`,
  });
  if (cruxGood) trustPts += 5;

  categories.push({
    id: "trust_perf",
    label: "Trust & performance",
    maxPoints: 10,
    earned: cruxExcluded ? Math.min(trustPts, 5) : trustPts,
    excluded: false,
    checks: trustChecks,
  });

  const maxScore = categories
    .filter((c) => !c.excluded)
    .reduce((sum, c) => sum + c.maxPoints, 0);
  const score = categories
    .filter((c) => !c.excluded)
    .reduce((sum, c) => sum + c.earned, 0);

  return {
    url,
    score,
    maxScore,
    grade: gradeFromScore(score, maxScore),
    siteType,
    categories,
    version: 2,
  };
}
