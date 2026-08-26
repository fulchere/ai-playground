import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { buildMetadata } from "@/lib/seo/metadata";
import { ToolContentShell } from "@/components/tools/ToolContentShell";
import { getPdfLinks } from "@/lib/pseo/links";

const ToolShell = dynamic(
  () => import("@/components/tools/ToolShell").then((m) => m.ToolShell),
  { loading: () => <div className="p-8 text-center text-muted">Loading tool…</div> },
);

export const metadata: Metadata = buildMetadata({
  title: "HTML to PDF API",
  description: "Convert URLs and HTML to PDF with JavaScript rendering. Async jobs and webhooks.",
  path: "/tools/pdf",
});

export default function PdfToolPage() {
  return (
    <ToolContentShell
      toolName="HTML to PDF"
      toolSlug="pdf"
      hubPath="/pdf"
      hubName="PDF Conversion"
      description="Convert a URL or HTML string to a PDF document."
      tldr="Render any URL or HTML as a print-ready PDF via headless Chrome."
      relatedLinks={getPdfLinks("html-to-pdf")}
      codeExamples={{
        node: `await fetch("https://useforgekit.dev/api/v1/pdf", {
  method: "POST",
  headers: { Authorization: "Bearer fk_live_...", "Content-Type": "application/json" },
  body: JSON.stringify({ url: "https://example.com", format: "A4" }),
});`,
        python: `requests.post("https://useforgekit.dev/api/v1/pdf",
  headers={"Authorization": "Bearer fk_live_..."},
  json={"url": "https://example.com"})`,
        curl: `curl -X POST https://useforgekit.dev/api/v1/pdf -H "Authorization: Bearer fk_live_..." -d '{"url":"https://example.com"}'`,
      }}
      faqs={[
        { question: "Does it support JavaScript?", answer: "Yes — full Chrome rendering engine." },
        { question: "Credits per PDF?", answer: "2.5 credits per conversion." },
      ]}
      sections={[
        { title: "Overview", content: <p>Generate PDFs from URLs or HTML snippets with accurate CSS and JavaScript rendering.</p> },
        { title: "Formats", content: <p>Supports A4, Letter, and custom dimensions with headers and footers.</p> },
      ]}
    >
      <div className="mt-8">
        <ToolShell title="" description="" endpoint="/api/v1/pdf" toolName="pdf" asyncJob fields={[
          { name: "url", label: "URL", placeholder: "https://example.com" },
          { name: "html", label: "HTML (optional)", placeholder: "<html>...</html>" },
        ]} />
      </div>
    </ToolContentShell>
  );
}
