import Link from "next/link";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildMetadata } from "@/lib/seo/metadata";
import { WORKFLOW_TEMPLATES } from "@/lib/pseo/templates";

export const metadata: Metadata = buildMetadata({
  title: "Workflow Templates — Automate Screenshots & PDFs",
  description: "Zapier-style workflow templates for screenshot, PDF, and QR automation.",
  path: "/workflows",
});

export default function WorkflowsHubPage() {
  return (
    <PageShell
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "Workflows", path: "/workflows" }]}
      title="Workflow Templates"
      tldr="Pre-built automation patterns connecting ForgeKit APIs to Slack, email, and scheduled jobs."
    >
      <ul>
        {WORKFLOW_TEMPLATES.map((w) => (
          <li key={w.slug}>
            <Link href={`/workflows/${w.slug}`} className="text-accent hover:underline">{w.title}</Link>
          </li>
        ))}
      </ul>
    </PageShell>
  );
}
