import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { HubRelatedLinks } from "@/components/pseo/HubRelatedLinks";
import { PseoHubFooter } from "@/components/pseo/UtilityCta";
import { buildMetadata } from "@/lib/seo/metadata";
import { howTo, jsonLdScript } from "@/lib/seo/schema";
import { WORKFLOW_TEMPLATES } from "@/lib/pseo/templates";

export const metadata: Metadata = buildMetadata({
  title: "Workflow Templates: Automate Screenshots & PDFs",
  description: "Zapier-style workflow templates for screenshot, PDF, and QR automation.",
  path: "/workflows",
});

export default function WorkflowsHubPage() {
  const schema = howTo({
    name: "ForgeKit Workflow Templates",
    description: "Pre-built automation patterns for screenshot, PDF, and QR tasks.",
    path: "/workflows",
    steps: WORKFLOW_TEMPLATES.map((w) => w.title),
  });

  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Workflows", path: "/workflows" }]}
      title="Workflow Templates"
      tldr="Pre-built automation patterns connecting ForgeKit APIs to Slack, email, and scheduled jobs."
      schemaScript={jsonLdScript(schema)}
    >
      <section>
        <h2>Automation recipes</h2>
        <p>
          Each template walks through triggers, API calls, and delivery steps. Pair with our{" "}
          <Link href="/integrations" className="text-accent hover:underline">integration guides</Link>{" "}
          for framework-specific setup.
        </p>
      </section>

      <ul className="mt-6 space-y-2">
        {WORKFLOW_TEMPLATES.map((w) => (
          <li key={w.slug}>
            <Link href={`/workflows/${w.slug}`} className="text-accent hover:underline">
              {w.title}
            </Link>
          </li>
        ))}
      </ul>

      <PseoHubFooter
        primaryHref="/signup?ref=workflow"
        primaryLabel="Get API key"
        secondaryLinks={[
          { href: "/integrations", label: "Integration guides" },
          { href: "/docs", label: "API docs" },
        ]}
      />
      <HubRelatedLinks hub="workflows" />
    </PageShell>
  );
}
