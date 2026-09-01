import type { Competitor } from "./types";
import { PRICING_TIERS } from "@/lib/pricing";

export function forgekitFeatureRow() {
  return {
    managed_infrastructure: true,
    api_response_ms: 1800,
    javascript_rendering: true,
    pdf_generation: true,
    mcp_support: true,
    free_tier: true,
    rate_limit_per_min: 60,
    sdk_languages: "REST, MCP, OpenAPI",
  };
}

export function comparisonTableRows(competitor: Competitor) {
  const fk = forgekitFeatureRow();
  const cm = competitor.featureMatrix;
  return [
    { feature: "Managed infrastructure", forgekit: fk.managed_infrastructure, competitor: cm.managed_infrastructure },
    { feature: "Avg response time (catalog)", forgekit: `${fk.api_response_ms}ms`, competitor: `${cm.api_response_ms}ms` },
    { feature: "JavaScript rendering", forgekit: fk.javascript_rendering, competitor: cm.javascript_rendering },
    { feature: "PDF generation", forgekit: fk.pdf_generation, competitor: cm.pdf_generation },
    { feature: "MCP / agent support", forgekit: fk.mcp_support, competitor: cm.mcp_support },
    { feature: "Free tier", forgekit: fk.free_tier, competitor: cm.free_tier },
    { feature: "Rate limit (req/min)", forgekit: fk.rate_limit_per_min, competitor: cm.rate_limit_per_min ?? "N/A" },
    { feature: "SDK languages", forgekit: fk.sdk_languages, competitor: cm.sdk_languages },
  ];
}

export function pricingComparison(competitor: Competitor) {
  const buildTier = PRICING_TIERS.find((t) => t.id === "build");
  return [
    { volume: "1,000 requests/mo", forgekit: "$19 (Starter)", competitor: competitor.pricingTiers[0]?.name ?? "Varies" },
    { volume: "10,000 requests/mo", forgekit: buildTier ? `$${buildTier.monthlyPrice} (Build)` : "$49", competitor: competitor.pricingTiers[1]?.name ?? "Contact sales" },
    { volume: "100,000 requests/mo", forgekit: "$99 (Scale)", competitor: competitor.pricingTiers[2]?.name ?? "Enterprise" },
  ];
}

export function migrationCodeExample(competitor: Competitor) {
  return {
    before: `// ${competitor.name} approach
const result = await captureWith${competitor.name.replace(/\s/g, "")}({
  url: "https://example.com",
  format: "png",
});`,
    after: `// ForgeKit: one REST call
const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
  method: "POST",
  headers: {
    "Authorization": "Bearer fk_live_...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ url: "https://example.com", width: 1280 }),
});
const { jobId } = await res.json();`,
  };
}

export function screenshotPageDataPoints(target: {
  domain: string;
  loadTimeMs?: number;
  techStack?: string[];
  mobileScore?: number;
  configTips?: string[];
}) {
  return [
    { key: "domain", value: target.domain },
    { key: "load_time_ms", value: target.loadTimeMs ?? 1200 },
    { key: "tech_stack", value: target.techStack ?? ["React", "Next.js"] },
    { key: "mobile_score", value: target.mobileScore ?? 85 },
    { key: "viewport_desktop", value: "1280x720" },
    { key: "viewport_mobile", value: "390x844" },
    { key: "recommended_wait_ms", value: 2000 },
    { key: "config_tips", value: target.configTips ?? [] },
  ];
}

export const WORKFLOW_TEMPLATES = [
  { slug: "screenshot-to-slack", title: "Send website screenshot to Slack", tool: "screenshot" },
  { slug: "pdf-to-email", title: "Email PDF report on schedule", tool: "pdf" },
  { slug: "qr-event-checkin", title: "QR event check-in workflow", tool: "qr" },
];

/** General capture guidance — not site-specific or community-sourced. */
export const CAPTURE_NOTES = [
  "Block third-party ad scripts for cleaner captures on news sites.",
  "Use fullPage: true sparingly; it increases credits and load time.",
  "Set waitForSelector when targeting SPAs with lazy-loaded content.",
  "Cache screenshots for 7 days when content doesn't change frequently.",
];

/** @deprecated Use CAPTURE_NOTES */
export const COMMUNITY_TIPS = CAPTURE_NOTES;
