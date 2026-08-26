import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolContentShell } from "@/components/tools/ToolContentShell";
import { getScreenshotLinks } from "@/lib/pseo/links";

const ToolShell = dynamic(
  () => import("@/components/tools/ToolShell").then((m) => m.ToolShell),
  { loading: () => <div className="p-8 text-center text-muted">Loading tool…</div> },
);

export const metadata: Metadata = buildMetadata({
  title: "Screenshot API — Capture Any URL",
  description: "Capture website screenshots via REST API. Async jobs, webhooks, MCP support. Try free with 250 credits.",
  path: "/tools/screenshot",
});

export default function ScreenshotToolPage() {
  const relatedLinks = getScreenshotLinks("google-com");

  return (
    <ToolContentShell
      toolName="Screenshot API"
      toolSlug="screenshot"
      hubPath="/screenshots"
      hubName="Website Screenshots"
      description="Capture screenshots of any public URL. Returns a job ID for async processing."
      tldr="POST a URL, get a PNG. ForgeKit handles headless Chrome, scaling, and retries."
      relatedLinks={relatedLinks}
      codeExamples={{
        node: `const res = await fetch("https://useforgekit.dev/api/v1/screenshot", {
  method: "POST",
  headers: {
    Authorization: "Bearer fk_live_...",
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ url: "https://example.com", width: 1280 }),
});`,
        python: `import requests
resp = requests.post(
    "https://useforgekit.dev/api/v1/screenshot",
    headers={"Authorization": "Bearer fk_live_..."},
    json={"url": "https://example.com", "width": 1280},
)`,
        curl: `curl -X POST https://useforgekit.dev/api/v1/screenshot \\
  -H "Authorization: Bearer fk_live_..." \\
  -d '{"url":"https://example.com","width":1280}'`,
      }}
      faqs={[
        { question: "What formats are supported?", answer: "PNG, WebP, and JPEG output formats." },
        { question: "Can I capture full-page screenshots?", answer: "Yes — set fullPage: true in the request body." },
        { question: "How many credits per screenshot?", answer: "1 credit standard, 2 for full-page." },
      ]}
      sections={[
        {
          title: "Overview",
          content: (
            <p>
              The Screenshot API renders any public URL in headless Chrome and returns a pixel-perfect image.
              Use it for visual regression, OG fallbacks, competitive monitoring, and AI agent browsing.
              Supports custom viewports, wait conditions, ad blocking, and cookie injection for authenticated pages.
            </p>
          ),
        },
        {
          title: "Async jobs",
          content: (
            <p>
              Long-running captures return a job ID. Poll GET /api/v1/jobs/{"{id}"} or configure a webhook
              for completion notification. Ideal for CI pipelines and batch processing.
            </p>
          ),
        },
      ]}
    >
      <div className="mt-8">
        <ToolShell
          title=""
          description=""
          endpoint="/api/v1/screenshot"
          toolName="screenshot"
          asyncJob
          fields={[
            { name: "url", label: "URL", placeholder: "https://example.com" },
            { name: "width", label: "Width", type: "number", defaultValue: "1280" },
            { name: "height", label: "Height", type: "number", defaultValue: "720" },
          ]}
        />
      </div>
    </ToolContentShell>
  );
}
