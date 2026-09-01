import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { IntegrationsHubContent } from "@/components/pseo/IntegrationsHubContent";
import { HubRelatedLinks } from "@/components/pseo/HubRelatedLinks";
import { buildMetadata } from "@/lib/seo/metadata";
import { webPage, jsonLdScript } from "@/lib/seo/schema";
import { getIntegrations } from "@/lib/pseo/data";

export const metadata: Metadata = buildMetadata({
  title: "ForgeKit Integrations: Next.js, Express, Django & More",
  description: "Integration guides for 100+ frameworks and platforms. Quick starts, code patterns, and starter templates.",
  path: "/integrations",
});

export default function IntegrationsHubPage() {
  const integrations = getIntegrations();
  const schema = webPage({
    name: "ForgeKit Integrations",
    description: "Connect ForgeKit to your stack.",
    path: "/integrations",
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Integrations", path: "/integrations" }]}
      title="Integrations"
      tldr="Connect ForgeKit screenshot, PDF, and QR APIs to your framework, serverless platform, or AI agent stack."
      schemaScript={jsonLdScript(schema)}
    >
      <IntegrationsHubContent integrations={integrations} />
      <HubRelatedLinks hub="integrations" />
    </PageShell>
  );
}
