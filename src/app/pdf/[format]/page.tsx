import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webApplication, jsonLdScript } from "@/lib/seo/schema";
import { getPdfFormat, getPdfFormats } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getPdfLinks } from "@/lib/pseo/links";

type Props = { params: Promise<{ format: string }> };

export async function generateStaticParams() {
  return getPdfFormats().map((f) => ({ format: f.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { format: slug } = await params;
  const f = getPdfFormat(slug);
  if (!f) return {};
  return buildPseoMetadata({
    title: f.title,
    description: f.description,
    path: `/pdf/${slug}`,
  });
}

export default async function PdfFormatPage({ params }: Props) {
  const { format: slug } = await params;
  const format = getPdfFormat(slug);
  if (!format) notFound();

  const schema = webApplication({
    name: format.title,
    description: format.description,
    path: `/pdf/${slug}`,
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "PDF", path: "/pdf" },
        { name: format.title, path: `/pdf/${slug}` },
      ]}
      title={format.title}
      tldr={`Convert ${format.format} to PDF with ForgeKit's API. Full CSS and JavaScript rendering, async jobs, and webhook callbacks.`}
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getPdfLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
      demo={
        <LiveApiDemo
          endpoint="/api/v1/pdf"
          fields={[
            { name: "url", label: "URL to convert", placeholder: "https://example.com", defaultValue: "https://example.com" },
          ]}
          title={`Try ${format.format} to PDF`}
        />
      }
    >
      <section>
        <h2>Overview</h2>
        <p>{format.description}</p>
        <p className="mt-4">
          ForgeKit renders {format.format} content through headless Chrome, producing print-ready PDFs
          with accurate fonts, layouts, and JavaScript-generated content.
        </p>
      </section>

      <section className="mt-8">
        <h2>API example</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{`curl -X POST https://useforgekit.dev/api/v1/pdf \\
  -H "Authorization: Bearer fk_live_..." \\
  -H "Content-Type: application/json" \\
  -d '{"url": "https://example.com", "format": "A4"}'`}</pre>
      </section>

      <section className="mt-8">
        <h2>Format benchmarks</h2>
        <table className="mt-4 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Metric</th>
              <th className="py-2 text-left">Value</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50"><td className="py-2">Avg conversion time</td><td>2.8s</td></tr>
            <tr className="border-b border-border/50"><td className="py-2">Max file size</td><td>50 MB</td></tr>
            <tr className="border-b border-border/50"><td className="py-2">Credits per conversion</td><td>2</td></tr>
            <tr className="border-b border-border/50"><td className="py-2">Supported input</td><td>{format.format}</td></tr>
          </tbody>
        </table>
      </section>

      <section className="mt-8">
        <h2>Use cases</h2>
        <ul>
          <li>Automated report generation from {format.format} sources</li>
          <li>Invoice and document archival pipelines</li>
          <li>Scheduled PDF exports in CI/CD workflows</li>
          <li>Agent-driven document creation via MCP tools</li>
        </ul>
      </section>

      <section className="mt-8">
        <p>
          <Link href="/tools/pdf" className="text-accent hover:underline">Try the PDF tool</Link>
          {" · "}
          <Link href="/signup" className="text-accent hover:underline">Get API key</Link>
        </p>
      </section>
    </PageShell>
  );
}
