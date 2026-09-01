import Link from "next/link";
import { FREE_TIER_CREDITS } from "@/lib/pricing";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { HubRelatedLinks } from "@/components/pseo/HubRelatedLinks";
import { PseoHubFooter } from "@/components/pseo/UtilityCta";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { buildMetadata } from "@/lib/seo/metadata";
import { webApplication, jsonLdScript } from "@/lib/seo/schema";
import { getPdfFormats } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "PDF Conversion API: HTML, URL, Markdown to PDF",
  description: "Convert HTML, URLs, Markdown, and documents to PDF with JavaScript rendering. 10 format guides with live demos.",
  path: "/pdf",
});

export default function PdfHubPage() {
  const formats = getPdfFormats();
  const schema = webApplication({
    name: "ForgeKit PDF API",
    description: "Convert web content to PDF programmatically.",
    path: "/pdf",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "PDF", path: "/pdf" }]}
      title="PDF Conversion API"
      tldr="Convert HTML, URLs, Markdown, DOCX, and more to print-ready PDFs. Full JavaScript rendering via headless Chrome."
      schemaScript={jsonLdScript(schema)}
      demo={<LiveApiDemo endpoint="/api/v1/pdf" title="Convert URL to PDF" />}
    >
      <section>
        <h2>Why a PDF conversion API?</h2>
        <p>
          Generating PDFs from web content is harder than it looks. Client-side libraries fail on complex CSS,
          JavaScript-rendered SPAs, and custom fonts. Server-side wkhtmltopdf cannot execute modern JavaScript.
          ForgeKit uses headless Chrome to produce accurate PDFs from any public URL or HTML snippet.
        </p>
        <p className="mt-4">
          Whether you need invoice PDFs, report exports, documentation archives, or automated compliance snapshots,
          the PDF API handles pagination, headers, footers, and A4/Letter formats through a simple REST interface.
        </p>
      </section>

      <section className="mt-8">
        <h2>Supported formats</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {formats.map((f) => (
            <li key={f.slug}>
              <Link prefetch={false} href={`/pdf/${f.slug}`} className="text-accent hover:underline">{f.title}</Link>
              <span className="ml-2 text-sm text-muted">- {f.description.slice(0, 60)}…</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2>How it works</h2>
        <ol>
          <li>Send a URL or HTML body to POST /api/v1/pdf</li>
          <li>ForgeKit renders in headless Chrome with your format settings</li>
          <li>Receive a PDF binary or async job ID for large documents</li>
          <li>Poll <code>/api/v1/jobs/&#123;id&#125;</code> for completion notification</li>
        </ol>
      </section>

      <section className="mt-8">
        <h2>Pricing</h2>
        <p>2.5 credits per PDF conversion. {FREE_TIER_CREDITS.toLocaleString()} free credits/month on Developer plan.</p>
      </section>

      <section className="mt-8">
        <h2>FAQ</h2>
        <div className="mt-4 space-y-4">
          <div><h3 className="font-semibold">Max page size?</h3><p className="text-muted">50 MB output, unlimited input URL length.</p></div>
          <div><h3 className="font-semibold">Custom headers/footers?</h3><p className="text-muted">Yes. Pass headerTemplate and footerTemplate in the request.</p></div>
          <div><h3 className="font-semibold">Landscape mode?</h3><p className="text-muted">Set landscape: true in the request body.</p></div>
        </div>
      </section>

      <PseoHubFooter
        primaryHref="/tools/pdf"
        primaryLabel="Try the PDF tool"
        secondaryLinks={[
          { href: "/docs", label: "API docs" },
          { href: "/signup?ref=pdf", label: "Get API key" },
        ]}
      />
      <HubRelatedLinks hub="pdf" />
    </PageShell>
  );
}
