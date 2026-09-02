import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { UtilityCta } from "@/components/pseo/UtilityCta";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webApplication, faqPage, jsonLdScript } from "@/lib/seo/schema";
import { getPdfFormat, getPdfFormats } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getPdfLinks } from "@/lib/pseo/links";
import { pdfCodeExample, pdfUseCases } from "@/lib/pseo/templates";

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

  const lastVerified = format.lastVerified ?? "2026-09-02";
  const benchmarks = format.benchmarks ?? {};
  const useCases = pdfUseCases(slug, format.format);
  const code = pdfCodeExample(slug);

  const schema = [
    webApplication({
      name: format.title,
      description: format.description,
      path: `/pdf/${slug}`,
    }),
    ...(format.faqs?.length ? [faqPage(format.faqs, `/pdf/${slug}`)] : []),
  ];

  const demoFields =
    slug === "html-to-pdf" || slug === "email-to-pdf"
      ? [
          {
            name: "html",
            label: "HTML body",
            placeholder: "<html><body><h1>Hello</h1></body></html>",
            defaultValue: "<html><body><h1>Hello</h1></body></html>",
          },
        ]
      : [
          {
            name: "url",
            label: "URL to convert",
            placeholder: "https://example.com",
            defaultValue: "https://example.com",
          },
        ];

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "PDF", path: "/pdf" },
        { name: format.title, path: `/pdf/${slug}` },
      ]}
      title={format.title}
      tldr={`Convert ${format.format} to PDF with ForgeKit's API. Full CSS and JavaScript rendering, async jobs, and webhook callbacks.`}
      lastVerified={lastVerified}
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getPdfLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
      demo={
        <LiveApiDemo
          endpoint="/api/v1/pdf"
          fields={demoFields}
          title={`Try ${format.format} to PDF`}
        />
      }
    >
      <section>
        <h2>API example</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{code}</pre>
      </section>

      <section className="mt-8">
        <h2>Overview</h2>
        <p>{format.description}</p>
        <p className="mt-4">
          ForgeKit renders {format.format} content through headless Chrome, producing print-ready PDFs
          with accurate fonts, layouts, and JavaScript-generated content.
        </p>
        {format.setupNotes && format.setupNotes.length > 0 && (
          <ul className="mt-4 list-disc pl-5 text-sm text-muted">
            {format.setupNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2>Format benchmarks</h2>
        <p className="text-sm text-muted">
          Illustrative catalog values — not measured from live conversions. Test in the playground above.
        </p>
        <table className="mt-4 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Metric</th>
              <th className="py-2 text-left">Value</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50">
              <td className="py-2">Avg conversion time</td>
              <td>{benchmarks.avgConversionSec ?? "2.8"}s</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-2">Max file size</td>
              <td>{benchmarks.maxFileSizeMb ?? 50} MB</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-2">Credits per conversion</td>
              <td>{benchmarks.creditsPerConversion ?? 2}</td>
            </tr>
            <tr className="border-b border-border/50">
              <td className="py-2">Input mode</td>
              <td>{benchmarks.inputMode ?? format.format}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="mt-8">
        <h2>Use cases</h2>
        <ul>
          {useCases.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      {format.faqs && format.faqs.length > 0 && (
        <section className="mt-8">
          <h2>FAQ</h2>
          {format.faqs.map((faq) => (
            <div key={faq.question} className="mt-4">
              <h3 className="text-base font-semibold">{faq.question}</h3>
              <p className="mt-1 text-muted">{faq.answer}</p>
            </div>
          ))}
        </section>
      )}

      <UtilityCta utility="pdf" refTag="pdf" />
    </PageShell>
  );
}
