import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolContentShell } from "@/components/tools/ToolContentShell";

const ToolShell = dynamic(() => import("@/components/tools/ToolShell").then((m) => m.ToolShell));

export const metadata: Metadata = buildMetadata({
  title: "Link Preview API",
  description: "Extract Open Graph metadata, titles, and descriptions from any URL.",
  path: "/tools/link-preview",
});

export default function LinkPreviewToolPage() {
  return (
    <ToolContentShell
      toolName="Link Preview API"
      toolSlug="link-preview"
      hubPath="/best-api"
      hubName="Best API"
      description="Fetch Open Graph and meta tags from any URL."
      tldr="0.5 credits per preview. Returns title, description, image, and favicon."
      codeExamples={{
        node: `await fetch("https://useforgekit.dev/api/v1/link-preview", { method: "POST", headers: { Authorization: "Bearer fk_live_..." }, body: JSON.stringify({ url: "https://example.com" }) });`,
        python: `requests.post("https://useforgekit.dev/api/v1/link-preview", json={"url": "https://example.com"}, headers={"Authorization": "Bearer fk_live_..."})`,
        curl: `curl -X POST https://useforgekit.dev/api/v1/link-preview -d '{"url":"https://example.com"}' -H "Authorization: Bearer fk_live_..."`,
      }}
      faqs={[
        { question: "What metadata is returned?", answer: "Title, description, OG image, favicon, and canonical URL." },
        { question: "SSRF protection?", answer: "Yes — private IP ranges and localhost are blocked." },
      ]}
      sections={[
        { title: "Overview", content: <p>Build rich link previews for chat apps, bookmark managers, and social feeds.</p> },
        { title: "Security", content: <p>Built-in SSRF protection blocks internal network requests.</p> },
      ]}
    >
      <div className="mt-8">
        <ToolShell title="" description="" endpoint="/api/v1/link-preview" fields={[
          { name: "url", label: "URL", placeholder: "https://example.com", defaultValue: "https://example.com" },
        ]} />
      </div>
    </ToolContentShell>
  );
}
