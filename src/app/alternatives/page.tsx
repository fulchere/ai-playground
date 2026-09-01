import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { AlternativesHubContent } from "@/components/pseo/AlternativesHubContent";
import { HubRelatedLinks } from "@/components/pseo/HubRelatedLinks";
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
    description: "Migration guides for popular screenshot and PDF APIs.",
    path: "/alternatives",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Alternatives", path: "/alternatives" }]}
      title="ForgeKit Alternatives"
      tldr="Switching from Puppeteer, Browserless, or ScreenshotOne? Migration guides with checklists and code examples — not benchmark tables."
      schemaScript={jsonLdScript(schema)}
    >
      <AlternativesHubContent competitors={competitors} />
      <HubRelatedLinks hub="alternatives" />
    </PageShell>
  );
}
