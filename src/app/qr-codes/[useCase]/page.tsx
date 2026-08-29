import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { LiveApiDemoLazy as LiveApiDemo } from "@/components/seo/LiveApiDemoLazy";
import { buildPseoMetadata } from "@/lib/pseo/metadata";
import { webApplication, jsonLdScript } from "@/lib/seo/schema";
import { getQrUseCase, getQrUseCases } from "@/lib/pseo/data";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { getQrLinks } from "@/lib/pseo/links";

type Props = { params: Promise<{ useCase: string }> };

export async function generateStaticParams() {
  return getQrUseCases().map((q) => ({ useCase: q.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { useCase: slug } = await params;
  const q = getQrUseCase(slug);
  if (!q) return {};
  return buildPseoMetadata({
    title: q.title,
    description: q.description,
    path: `/qr-codes/${slug}`,
  });
}

export default async function QrUseCasePage({ params }: Props) {
  const { useCase: slug } = await params;
  const useCase = getQrUseCase(slug);
  if (!useCase) notFound();

  const schema = webApplication({
    name: useCase.title,
    description: useCase.description,
    path: `/qr-codes/${slug}`,
  });

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "QR Codes", path: "/qr-codes" },
        { name: useCase.title, path: `/qr-codes/${slug}` },
      ]}
      title={useCase.title}
      tldr={useCase.description}
      relatedLinksSlot={
        <RelatedLinksSection loader={() => getQrLinks(slug)} />
      }
      schemaScript={jsonLdScript(schema)}
      demo={
        <LiveApiDemo
          endpoint="/api/v1/qr"
          fields={[
            { name: "data", label: "QR data", placeholder: "URL or text", defaultValue: useCase.exampleData ?? "https://example.com" },
          ]}
          title="Generate QR code"
        />
      }
    >
      <section>
        <h2>About this use case</h2>
        <p>{useCase.description}</p>
        <p className="mt-4">
          Category: <strong>{useCase.category}</strong>. Generate trackable, high-resolution QR codes
          via API with custom colors, error correction, and SVG/PNG output.
        </p>
      </section>

      <section className="mt-8">
        <h2>Print size guide</h2>
        <table className="mt-4 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left">Distance</th>
              <th className="py-2 text-left">Min size</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border/50"><td className="py-2">Handheld (15cm)</td><td>2×2 cm</td></tr>
            <tr className="border-b border-border/50"><td className="py-2">Poster (1m)</td><td>15×15 cm</td></tr>
            <tr className="border-b border-border/50"><td className="py-2">Billboard (5m)</td><td>50×50 cm</td></tr>
          </tbody>
        </table>
      </section>

      <section className="mt-8">
        <h2>API example</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{`curl -X POST https://useforgekit.dev/api/v1/qr \\
  -H "Authorization: Bearer fk_live_..." \\
  -d '{"data": "${useCase.exampleData ?? "https://example.com"}", "size": 512}'`}</pre>
      </section>

      <section className="mt-8">
        <h2>Best practices</h2>
        <ul>
          <li>Use high error correction (level H) for print materials</li>
          <li>Test scan distance before bulk printing</li>
          <li>Include a short URL redirect for analytics tracking</li>
          <li>Ensure sufficient contrast between foreground and background</li>
        </ul>
      </section>

      <section className="mt-8">
        <p>
          <Link href="/tools/qr" className="text-accent hover:underline">Try QR generator</Link>
          {" · "}
          <Link href="/signup" className="text-accent hover:underline">Get API key</Link>
        </p>
      </section>
    </PageShell>
  );
}
