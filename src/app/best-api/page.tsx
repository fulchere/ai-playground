import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { HubRelatedLinks } from "@/components/pseo/HubRelatedLinks";
import { PseoHubFooter } from "@/components/pseo/UtilityCta";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";
import { getBestApiEntries } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "Best API Guides: Screenshot, PDF & QR by Language",
  description: "Find the best screenshot, PDF, and QR code API for Node.js, Python, Go, Ruby, and more.",
  path: "/best-api",
});

export default function BestApiHubPage() {
  const entries = getBestApiEntries();
  const schema = webPage({
    name: "Best API Guides",
    description: "Best developer utility APIs by language.",
    path: "/best-api",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Best API", path: "/best-api" }]}
      title="Best API Guides"
      tldr="Language-specific guides for choosing and integrating screenshot, PDF, and QR code APIs."
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Utility × Language matrix</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="py-2 text-left">Utility</th>
                <th className="py-2 text-left">Languages</th>
              </tr>
            </thead>
            <tbody>
              {[...new Set(entries.map((e) => e.utility))].map((utility) => (
                <tr key={utility} className="border-b border-border/50">
                  <td className="py-2">{utility.replace(/-/g, " ")}</td>
                  <td className="py-2">
                    {entries.filter((e) => e.utility === utility).map((e) => (
                      <Link prefetch={false} key={e.slug} href={`/best-api/${e.utility}/${e.language}`} className="mr-2 text-accent hover:underline">
                        {e.language}
                      </Link>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <PseoHubFooter
        primaryHref="/docs"
        primaryLabel="API documentation"
        secondaryLinks={[
          { href: "/integrations", label: "Integration guides" },
          { href: "/signup?ref=best-api", label: "Get API key" },
        ]}
      />
      <HubRelatedLinks hub="best_api" />
    </PageShell>
  );
}
