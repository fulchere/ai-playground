import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";
import { getCompetitors } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "ForgeKit Alternatives: Screenshot & PDF API Replacements",
  description: "Looking for alternatives to Puppeteer, Browserless, ScreenshotOne, or PDFShift? Migrate to ForgeKit.",
  path: "/alternatives",
});

export default function AlternativesHubPage() {
  const competitors = getCompetitors();
  const schema = webPage({
    name: "ForgeKit Alternatives",
    description: "Alternative to popular screenshot and PDF APIs.",
    path: "/alternatives",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Alternatives", path: "/alternatives" }]}
      title="ForgeKit Alternatives"
      tldr="Switching from Puppeteer, Browserless, or ScreenshotOne? ForgeKit offers managed utility APIs with MCP support and unified credits."
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Popular alternatives</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {competitors.map((c) => (
            <li key={c.slug}>
              <Link prefetch={false} href={`/alternatives/${c.slug}`} className="text-accent hover:underline">
                {c.name} alternative
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
