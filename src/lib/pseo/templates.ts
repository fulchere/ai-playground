import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import type { BenchmarkSnapshot, Competitor } from "./types";
import {
  CREDIT_PACKS,
  CREDIT_WEIGHTS,
  SIGNUP_CREDITS,
  PAYG_USD_PER_CREDIT,
} from "@/lib/pricing";
import { paygUsdForScreenshots } from "@/lib/marketing/billing-copy";
import { getCompetitors } from "./data";

export function formatLatencyMs(
  ms: number | null | undefined,
  snap?: BenchmarkSnapshot,
): string {
  if (snap?.status === "pending" || ms == null) return "Pending measurement";
  return `${ms}ms`;
}

function loadForgekitBenchmark(): {
  api_response_ms: number | null;
  benchmarkSnapshot: BenchmarkSnapshot;
} {
  const path = resolve(process.cwd(), "data/benchmark/forgekit-latest.json");
  if (!existsSync(path)) {
    return {
      api_response_ms: null,
      benchmarkSnapshot: {
        status: "pending",
        provider: "forgekit",
        methodologyUrl: "/benchmarks/methodology",
      },
    };
  }

  const data = JSON.parse(readFileSync(path, "utf8")) as {
    p50Ms?: number;
    p95Ms?: number;
    measuredAt?: string;
    corpusVersion?: string;
    successRate?: number;
    sampleRuns?: number;
    sampleUrls?: number;
    runIds?: string[];
  };

  return {
    api_response_ms: data.p50Ms ?? null,
    benchmarkSnapshot: {
      status: data.measuredAt ? "measured" : "pending",
      provider: "forgekit",
      measuredAt: data.measuredAt,
      corpusVersion: data.corpusVersion,
      p50Ms: data.p50Ms,
      p95Ms: data.p95Ms,
      successRate: data.successRate,
      sampleRuns: data.sampleRuns,
      sampleUrls: data.sampleUrls,
      runIds: data.runIds,
      methodologyUrl: "/benchmarks/methodology",
    },
  };
}

export function getForgekitBenchmarkSnapshot(): BenchmarkSnapshot {
  return loadForgekitBenchmark().benchmarkSnapshot;
}

export function forgekitBenchmarkStatus() {
  const snap = getForgekitBenchmarkSnapshot();
  return {
    measured: snap.status === "measured",
    measuredAt: snap.measuredAt,
  };
}

export function forgekitFeatureRow() {
  const bench = loadForgekitBenchmark();
  return {
    managed_infrastructure: true,
    api_response_ms: bench.api_response_ms,
    benchmarkSnapshot: bench.benchmarkSnapshot,
    javascript_rendering: true,
    pdf_generation: true,
    mcp_support: true,
    free_tier: true,
    rate_limit_per_min: 60,
    sdk_languages: "REST, MCP, OpenAPI",
  };
}

export function benchmarkLatencyRow(competitor: Competitor) {
  const fk = forgekitFeatureRow();
  const competitorMs =
    typeof competitor.featureMatrix.api_response_ms === "number"
      ? competitor.featureMatrix.api_response_ms
      : null;
  return {
    forgekitMs: fk.api_response_ms,
    competitorMs,
    forgekitSnapshot: fk.benchmarkSnapshot,
    competitorSnapshot: competitor.benchmarkSnapshot,
  };
}

export function comparisonFeatureRows(competitor: Competitor) {
  const fk = forgekitFeatureRow();
  const cm = competitor.featureMatrix;
  return [
    { feature: "Managed infrastructure", forgekit: fk.managed_infrastructure, competitor: cm.managed_infrastructure },
    { feature: "JavaScript rendering", forgekit: fk.javascript_rendering, competitor: cm.javascript_rendering },
    { feature: "PDF generation", forgekit: fk.pdf_generation, competitor: cm.pdf_generation },
    { feature: "MCP / agent support", forgekit: fk.mcp_support, competitor: cm.mcp_support },
    { feature: "Free tier", forgekit: fk.free_tier, competitor: cm.free_tier },
    { feature: "Rate limit (req/min)", forgekit: fk.rate_limit_per_min, competitor: cm.rate_limit_per_min ?? "N/A" },
    { feature: "SDK languages", forgekit: fk.sdk_languages, competitor: cm.sdk_languages },
  ];
}

export function comparisonTableRows(competitor: Competitor) {
  const latency = benchmarkLatencyRow(competitor);
  const features = comparisonFeatureRows(competitor);
  return [
    features[0],
    {
      feature: "P50 response time (CI corpus)",
      forgekit: formatLatencyMs(latency.forgekitMs, latency.forgekitSnapshot),
      competitor: formatLatencyMs(latency.competitorMs, latency.competitorSnapshot),
    },
    ...features.slice(1),
  ];
}

export function pricingComparison(competitor: Competitor) {
  const largePack = CREDIT_PACKS.find((p) => p.id === "large")!;
  return [
    {
      volume: "1,000 requests/mo",
      forgekit: `Free (${SIGNUP_CREDITS.toLocaleString()} credits to start)`,
      competitor: competitor.pricingTiers[0]?.name ?? "Varies",
    },
    {
      volume: "10,000 requests/mo",
      forgekit: paygUsdForScreenshots(10_000),
      competitor: competitor.pricingTiers[1]?.name ?? "Contact sales",
    },
    {
      volume: "100,000 requests/mo",
      forgekit: `$${(100_000 * CREDIT_WEIGHTS.screenshot * PAYG_USD_PER_CREDIT).toFixed(0)} PAYG or $${largePack.priceUsd} pack`,
      competitor: competitor.pricingTiers[2]?.name ?? "Enterprise",
    },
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

export function comparisonVerdict(competitor: Competitor) {
  return {
    competitor: competitor.strengths[0] ?? `you need ${competitor.category} capabilities`,
    forgekit:
      "you want a managed screenshot and PDF API with one credit pool, REST + OpenAPI, and optional MCP for agents",
  };
}

export function alternativePainPoints(competitor: Competitor) {
  return competitor.weaknesses;
}

export function otherAlternatives(competitor: Competitor, limit = 4) {
  return getCompetitors()
    .filter((c) => c.slug !== competitor.slug && c.category === competitor.category)
    .slice(0, limit)
    .map((c) => ({
      name: c.name,
      slug: c.slug,
      href: `/alternatives/${c.slug}`,
      bestFor: c.strengths[0] ?? c.category,
    }));
}

export function alternativeFeatureMapping(competitor: Competitor) {
  return [
    { competitor: "Screenshot capture", forgekit: "POST /v1/screenshot" },
    { competitor: "PDF generation", forgekit: "POST /v1/pdf" },
    { competitor: "QR codes", forgekit: "GET/POST /v1/qr" },
    { competitor: "Agent integration", forgekit: "REST + OpenAPI; MCP optional" },
    {
      competitor: competitor.featureMatrix.managed_infrastructure ? "Managed infra" : "Self-hosted",
      forgekit: "Fully managed",
    },
  ];
}

export function alternativeMigrationSteps(competitor: Competitor) {
  const notes = competitor.migrationNotes ?? [];
  if (notes.length > 0) return notes;
  return [
    "Create a ForgeKit account and generate an API key",
    `Replace ${competitor.name} SDK calls with ForgeKit REST endpoints`,
    "Map response formats (PNG, PDF, SVG) to your existing pipeline",
    "Update job polling for async screenshot and PDF completion",
    `Remove ${competitor.name} infrastructure dependencies`,
  ];
}

export function alternativeTldr(competitor: Competitor) {
  return `Developers search for ${competitor.name} alternatives when pricing, DX, or agent workflows no longer fit. This guide covers switching paths — see the comparison page for side-by-side benchmarks.`;
}

export function competitorDemoEndpoint(competitor: Competitor): string {
  if (competitor.category.includes("pdf")) return "/api/v1/pdf";
  if (competitor.category.includes("qr")) return "/api/v1/qr";
  return "/api/v1/screenshot";
}

export const CATEGORY_CAPTURE_NOTES: Record<string, string[]> = {
  saas: [
    "Wait for auth-gated dashboards to finish loading before capture.",
    "Use waitForSelector on chart containers in analytics apps.",
    "Block third-party chat widgets that overlay the viewport.",
    "Set device presets when capturing mobile-responsive SaaS layouts.",
  ],
  ecommerce: [
    "Block cookie banners and promo modals for cleaner product shots.",
    "Wait for dynamic pricing and inventory badges to render.",
    "Use fullPage sparingly on long category listing pages.",
    "Cache captures when product pages change infrequently.",
  ],
  news: [
    "Block ad scripts and sticky paywall overlays when possible.",
    "Increase wait time for lazy-loaded article images.",
    "Capture above-the-fold first for paywalled sites.",
    "Respect robots.txt and site terms for automated capture.",
  ],
  default: CAPTURE_NOTES,
};

export function captureNotesForCategory(category: string): string[] {
  return CATEGORY_CAPTURE_NOTES[category] ?? CAPTURE_NOTES;
}

export function integrationPatterns(category: string): string[] {
  switch (category) {
    case "framework":
      return [
        "Call ForgeKit from a server route or API handler — never expose API keys in client bundles.",
        "Poll /api/v1/jobs/{id} for async screenshot and PDF jobs.",
        "Return CDN URLs to your frontend after job completion.",
      ];
    case "serverless":
      return [
        "Store FORGEKIT_API_KEY in platform secrets (Vercel, Lambda, Cloudflare).",
        "Keep function timeouts above your longest capture waitMs.",
        "Poll job status or use client-side callbacks after async jobs complete.",
      ];
    case "ai":
      return [
        "Connect agents via MCP at /mcp for tool discovery.",
        "Use x402 USDC on supported endpoints when no API key is configured.",
        "Expose screenshot, PDF, and QR tools through your agent's tool list.",
      ];
    case "workflow":
      return [
        "Trigger captures from scheduled workflows or event handlers.",
        "Chain async jobs: screenshot → PDF → notification.",
        "Store job IDs in your workflow state for retries.",
      ];
    case "ci-cd":
      return [
        "Run visual regression checks in CI with viewport captures.",
        "Fail builds when screenshot diffs exceed your threshold.",
        "Cache baseline images in artifact storage between runs.",
      ];
    default:
      return [
        "Use REST for server-side automation and MCP for agent clients.",
        "Start with async jobs for captures longer than 5 seconds.",
        "Poll /api/v1/jobs/{id} until status is completed.",
      ];
  }
}

export const STARTER_REPO_URLS: Record<string, string> = {
  "forgekit-starter-nextjs":
    "https://github.com/fulchere/ai-playground/tree/main/starters/forgekit-starter-nextjs",
  "forgekit-starter-express":
    "https://github.com/fulchere/ai-playground/tree/main/starters/forgekit-starter-express",
  "forgekit-starter-django":
    "https://github.com/fulchere/ai-playground/tree/main/starters/forgekit-starter-django",
  "forgekit-starter-fastapi":
    "https://github.com/fulchere/ai-playground/tree/main/starters/forgekit-starter-fastapi",
  "forgekit-starter-rails":
    "https://github.com/fulchere/ai-playground/tree/main/starters/forgekit-starter-rails",
};

export function bestApiCodeExample(utility: string, language: string): string {
  const endpoints: Record<string, { path: string; body: string }> = {
    screenshot: {
      path: "/api/v1/screenshot",
      body: '{ "url": "https://example.com", "width": 1280 }',
    },
    pdf: {
      path: "/api/v1/pdf",
      body: '{ "url": "https://example.com", "format": "A4" }',
    },
    qr: {
      path: "/api/v1/qr",
      body: '{ "data": "https://useforgekit.dev", "size": 256 }',
    },
    og: {
      path: "/api/v1/og",
      body: '{ "title": "Hello", "description": "ForgeKit" }',
    },
  };
  const ep = endpoints[utility] ?? endpoints.screenshot;
  if (language === "python") {
    return `import requests

res = requests.post(
    "https://useforgekit.dev${ep.path}",
    headers={"Authorization": "Bearer fk_live_..."},
    json=${ep.body.replace(/"/g, '"')},
)
print(res.json())`;
  }
  return `const res = await fetch("https://useforgekit.dev${ep.path}", {
  method: "POST",
  headers: {
    Authorization: "Bearer fk_live_...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify(${ep.body}),
});
const data = await res.json();`;
}

const PDF_API = "https://useforgekit.dev/api/v1/pdf";

export function pdfCodeExample(slug: string): string {
  const pilots: Record<string, string> = {
    "html-to-pdf": `# Render inline HTML to PDF
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{
    "html": "<html><head><style>@page { margin: 1in; }</style></head><body><h1>Invoice</h1><p>Line items...</p></body></html>",
    "format": "A4"
  }'`,
    "url-to-pdf": `# Capture a public URL as PDF (headless Chrome + JS)
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com/report", "format": "A4", "blockAds": true}'`,
    "markdown-to-pdf": `# Pipeline: render Markdown to HTML, then POST html
# const html = markdownToHtml(mdSource);
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"html": "<article><h1>Release notes</h1><pre><code>npm install</code></pre></article>", "format": "A4"}'`,
    "docx-to-pdf": `# Pipeline: convert DOCX to HTML (LibreOffice/pandoc), host or inline
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://cdn.example.com/exports/contract.html", "format": "Letter"}'`,
    "csv-to-pdf": `# Pipeline: build an HTML table from CSV rows, POST html
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"html": "<table><tr><th>SKU</th><th>Qty</th></tr><tr><td>A1</td><td>12</td></tr></table>", "format": "A4"}'`,
    "json-to-pdf": `# Wrap pretty-printed JSON in HTML for readable PDF reports
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"html": "<pre style=\\"font-family:monospace\\">{\\"status\\":\\"ok\\",\\"count\\":42}</pre>", "format": "A4"}'`,
    "xml-to-pdf": `# Host transformed XML-as-HTML or inline escaped markup
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://reports.example.com/feed/summary.html", "format": "A4"}'`,
    "pptx-to-pdf": `# Pipeline: export slides to HTML (or PDF host page), then url capture
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://slides.example.com/deck-q3/", "format": "A4"}'`,
    "xlsx-to-pdf": `# Pipeline: render sheet range to HTML table, POST html
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"html": "<h1>Q3 Revenue</h1><table><tr><td>North</td><td>$1.2M</td></tr></table>", "format": "A4"}'`,
    "email-to-pdf": `# Archive email HTML body (inline styles preserved)
curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"html": "<div><p>Hi team,</p><p>See attached summary below.</p></div>", "format": "A4"}'`,
  };
  if (pilots[slug]) return pilots[slug];
  return `curl -X POST ${PDF_API} \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com", "format": "A4"}'`;
}

const PDF_SLUG_MARKERS: Record<string, string[]> = {
  "html-to-pdf": ['"html":'],
  "url-to-pdf": ['"url":', "blockAds"],
  "markdown-to-pdf": ["Pipeline:", '"html":'],
  "docx-to-pdf": ["Pipeline:", '"url":'],
  "csv-to-pdf": ["Pipeline:", "<table>"],
  "json-to-pdf": ["<pre"],
  "xml-to-pdf": ["Pipeline:", '"url":'],
  "pptx-to-pdf": ["Pipeline:", '"url":'],
  "xlsx-to-pdf": ["Pipeline:", "<table>"],
  "email-to-pdf": ['"html":', "email"],
};

export function isGenericPdfCodeExample(slug: string): boolean {
  const code = pdfCodeExample(slug);
  const markers = PDF_SLUG_MARKERS[slug];
  if (!markers) return code.includes('"url": "https://example.com"') && !code.includes("Pipeline:");
  return !markers.every((m) => code.includes(m));
}

export function pdfUseCases(slug: string, format: string): string[] {
  const cases: Record<string, string[]> = {
    "html-to-pdf": [
      "Invoice and receipt generation from server-rendered HTML",
      "Certificate and letter PDFs with custom CSS",
      "Batch document rendering from templating engines",
      "Agent-generated reports via MCP pdf tools",
    ],
    "url-to-pdf": [
      "Archive marketing landing pages with JavaScript widgets",
      "Compliance snapshots of authenticated public dashboards",
      "Scheduled captures of competitor pricing pages",
      "Print-ready exports of SPA admin consoles",
    ],
    "markdown-to-pdf": [
      "Developer docs and README exports for customers",
      "Release notes PDFs from CI markdown artifacts",
      "Internal wiki pages rendered for offline review",
      "Technical spec handoffs with code blocks preserved",
    ],
    "docx-to-pdf": [
      "Contract PDFs after DOCX-to-HTML conversion in your pipeline",
      "Legal document archival from Word exports",
      "HR policy packets distributed as PDF",
      "Proposal generation from templated Word files",
    ],
    "csv-to-pdf": [
      "Tabular sales reports from CSV ETL output",
      "Inventory snapshots for warehouse teams",
      "Finance close packs from spreadsheet extracts",
      "Data shareouts with print-friendly layouts",
    ],
    "json-to-pdf": [
      "API audit logs formatted for compliance review",
      "Configuration dumps for change-management records",
      "Webhook payload archives in human-readable PDF",
      "Debug bundles attached to support tickets",
    ],
    "xml-to-pdf": [
      "Enterprise feed summaries rendered for stakeholders",
      "Legacy XML report distribution as PDF",
      "Schema-validated document exports",
      "Regulatory filing previews before submission",
    ],
    "pptx-to-pdf": [
      "Slide deck distribution after HTML export",
      "Investor update PDFs from presentation sources",
      "Training material archives",
      "Sales enablement packets from slide libraries",
    ],
    "xlsx-to-pdf": [
      "Financial statement PDFs from sheet exports",
      "Budget workbooks shared as read-only PDF",
      "Ops metrics tables from Excel extracts",
      "Board reporting packs with formatted tables",
    ],
    "email-to-pdf": [
      "Customer communication archival",
      "Support thread PDFs for CRM records",
      "Newsletter snapshots for compliance",
      "Transactional email proof-of-delivery",
    ],
  };
  return (
    cases[slug] ?? [
      `Automated ${format} to PDF generation pipelines`,
      "Invoice and document archival",
      "Scheduled PDF exports in CI/CD workflows",
      "Agent-driven document creation via MCP tools",
    ]
  );
}

export function integrationQuickStart(slug: string, name: string, category: string): string {
  const pilots: Record<string, string> = {
    nextjs: `// app/api/screenshot/route.ts
export async function POST(req: Request) {
  const { url } = await req.json();
  const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.FORGEKIT_API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });
  return Response.json(await res.json());
}`,
    express: `// routes/screenshot.js
const express = require("express");
const router = express.Router();

router.post("/screenshot", async (req, res) => {
  const r = await fetch("https://useforgekit.dev/api/v1/screenshot", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.FORGEKIT_API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url: req.body.url, width: 1280 }),
  });
  res.json(await r.json());
});

module.exports = router;`,
    rails: `# app/controllers/screenshots_controller.rb
class ScreenshotsController < ApplicationController
  def create
    resp = HTTParty.post(
      "https://useforgekit.dev/api/v1/screenshot",
      headers: { "Authorization" => "Bearer #{ENV['FORGEKIT_API_KEY']}" },
      body: { url: params[:url], width: 1280 }.to_json,
    )
    render json: resp.parsed_response
  end
end`,
    laravel: `// routes/api.php + controller
Route::post('/screenshot', function (Request $request) {
    $resp = Http::withToken(env('FORGEKIT_API_KEY'))
        ->post('https://useforgekit.dev/api/v1/screenshot', [
            'url' => $request->input('url'),
            'width' => 1280,
        ]);
    return $resp->json();
});`,
    "aws-lambda": `// handler.ts — store FORGEKIT_API_KEY in Lambda env
export const handler = async (event) => {
  const { url } = JSON.parse(event.body ?? "{}");
  const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.FORGEKIT_API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });
  return { statusCode: 200, body: JSON.stringify(await res.json()) };
};`,
    supabase: `// supabase/functions/screenshot/index.ts
Deno.serve(async (req) => {
  const { url } = await req.json();
  const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${Deno.env.get("FORGEKIT_API_KEY")}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });
  return new Response(JSON.stringify(await res.json()));
});`,
    n8n: `// n8n HTTP Request node
// Method: POST
// URL: https://useforgekit.dev/api/v1/screenshot
// Header: Authorization = Bearer {{$env.FORGEKIT_API_KEY}}
// Body: { "url": "{{$json.url}}", "width": 1280 }`,
    zapier: `// Zapier Webhooks by Zapier → POST
// URL: https://useforgekit.dev/api/v1/screenshot
// Headers: Authorization: Bearer <FORGEKIT_API_KEY>
// Data: url, width: 1280`,
    django: `# views.py
import requests
from django.conf import settings

def capture_screenshot(request):
    resp = requests.post(
        "https://useforgekit.dev/api/v1/screenshot",
        headers={"Authorization": f"Bearer {settings.FORGEKIT_API_KEY}"},
        json={"url": request.POST["url"], "width": 1280},
    )
    return JsonResponse(resp.json())`,
    fastapi: `# main.py
import httpx
from fastapi import FastAPI

app = FastAPI()

@app.post("/screenshot")
async def capture(url: str):
    async with httpx.AsyncClient() as client:
        res = await client.post(
            "https://useforgekit.dev/api/v1/screenshot",
            headers={"Authorization": f"Bearer {os.environ['FORGEKIT_API_KEY']}"},
            json={"url": url, "width": 1280},
        )
    return res.json()`,
    "vercel-functions": `// api/screenshot.ts
export default async function handler(req, res) {
  const r = await fetch("https://useforgekit.dev/api/v1/screenshot", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${process.env.FORGEKIT_API_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url: req.body.url, width: 1280 }),
  });
  res.status(200).json(await r.json());
}`,
    cursor: `// Add to Cursor MCP config (~/.cursor/mcp.json)
{
  "mcpServers": {
    "forgekit": {
      "url": "https://useforgekit.dev/mcp",
      "headers": { "Authorization": "Bearer fk_live_..." }
    }
  }
}`,
    langchain: `from langchain.tools import tool
import httpx

@tool
def forgekit_screenshot(url: str) -> dict:
    """Capture a screenshot via ForgeKit API."""
    resp = httpx.post(
        "https://useforgekit.dev/api/v1/screenshot",
        headers={"Authorization": "Bearer fk_live_..."},
        json={"url": url, "width": 1280},
    )
    return resp.json()`,
  };
  if (pilots[slug]) return pilots[slug];
  if (category === "ai") {
    return `// Connect agents via MCP at https://useforgekit.dev/mcp
// Or call REST directly from your ${name} pipeline`;
  }
  return `const FORGEKIT_KEY = process.env.FORGEKIT_API_KEY;

async function captureScreenshot(url: string) {
  const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
    method: "POST",
    headers: {
      Authorization: \`Bearer \${FORGEKIT_KEY}\`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ url, width: 1280 }),
  });
  return res.json();
}`;
}

export const GENERIC_INTEGRATION_MARKERS = [
  "async function captureScreenshot(url: string)",
  "const FORGEKIT_KEY = process.env.FORGEKIT_API_KEY",
] as const;

export function isGenericIntegrationQuickStart(
  slug: string,
  name: string,
  category: string,
): boolean {
  const code = integrationQuickStart(slug, name, category);
  return GENERIC_INTEGRATION_MARKERS.every((marker) => code.includes(marker));
}

export function workflowCodeExamples(
  slug: string,
  tool: string,
): { node: string; python: string } {
  const endpoint =
    tool === "pdf" ? "/api/v1/pdf" : tool === "qr" ? "/api/v1/qr" : "/api/v1/screenshot";
  const pyJson =
    tool === "pdf"
      ? '{"url": "https://example.com/report", "format": "A4"}'
      : tool === "qr"
        ? '{"data": "https://event.example.com/checkin", "size": 256}'
        : '{"url": "https://example.com", "width": 1280}';
  const jsBody =
    tool === "pdf"
      ? '{ url: "https://example.com/report", format: "A4" }'
      : tool === "qr"
        ? '{ data: "https://event.example.com/checkin", size: 256 }'
        : '{ url: "https://example.com", width: 1280 }';

  return {
    node: `// Workflow: ${slug}
const res = await fetch("https://useforgekit.dev${endpoint}", {
  method: "POST",
  headers: {
    Authorization: "Bearer " + process.env.FORGEKIT_API_KEY,
    "Content-Type": "application/json",
  },
  body: JSON.stringify(${jsBody}),
});
const job = await res.json();
// Poll GET /api/v1/jobs/{job.id} until completed, then deliver to Slack/email`,
    python: `# Workflow: ${slug}
import os, requests

resp = requests.post(
    "https://useforgekit.dev${endpoint}",
    headers={"Authorization": f"Bearer {os.environ['FORGEKIT_API_KEY']}"},
    json=${pyJson},
)
job = resp.json()
# Poll job status, then post result to your destination`,
  };
}

export const WORKFLOW_FAQS: Record<string, Array<{ question: string; answer: string }>> = {
  "screenshot-to-slack": [
    {
      question: "How do I send a ForgeKit screenshot to Slack?",
      answer:
        "Capture via POST /api/v1/screenshot, poll the async job until completed, then post the CDN URL to a Slack incoming webhook or chat.postMessage attachment.",
    },
    {
      question: "Should I use sync or async jobs for Slack alerts?",
      answer:
        "Use async jobs when pages have heavy JavaScript. Slack notifications can fire from your job-completion handler once the screenshot URL is ready.",
    },
    {
      question: "Can I schedule this workflow?",
      answer:
        "Yes. Trigger from cron (GitHub Actions, Vercel Cron, or Inngest) on a schedule, or chain from an event webhook when content changes.",
    },
  ],
};

export function screenshotCodeExamples(domain: string) {
  const url = `https://${domain}`;
  return {
    node: `const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
  method: "POST",
  headers: {
    Authorization: "Bearer fk_live_...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ url: "${url}", width: 1280, waitMs: 2000 }),
});
const { jobId } = await res.json();`,
    python: `import requests

res = requests.post(
    "https://useforgekit.dev/api/v1/screenshot",
    headers={"Authorization": "Bearer fk_live_..."},
    json={"url": "${url}", "width": 1280, "waitMs": 2000},
)
print(res.json())`,
    curl: `curl -X POST https://useforgekit.dev/api/v1/screenshot \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url": "${url}", "width": 1280, "waitMs": 2000}'`,
  };
}

/** @deprecated Use CAPTURE_NOTES */
export const COMMUNITY_TIPS = CAPTURE_NOTES;
