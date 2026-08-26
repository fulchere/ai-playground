import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { buildMetadata } from "@/lib/seo/metadata";
import { WORKFLOW_TEMPLATES } from "@/lib/pseo/templates";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return WORKFLOW_TEMPLATES.map((w) => ({ slug: w.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const w = WORKFLOW_TEMPLATES.find((t) => t.slug === slug);
  if (!w) return {};
  return buildMetadata({ title: w.title, description: w.title, path: `/workflows/${slug}` });
}

export default async function WorkflowPage({ params }: Props) {
  const { slug } = await params;
  const workflow = WORKFLOW_TEMPLATES.find((w) => w.slug === slug);
  if (!workflow) notFound();

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Workflows", path: "/workflows" },
        { name: workflow.title, path: `/workflows/${slug}` },
      ]}
      title={workflow.title}
      tldr={`Automate ${workflow.tool} tasks with ForgeKit API and webhooks.`}
    >
      <section>
        <h2>Steps</h2>
        <ol>
          <li>Configure ForgeKit API key</li>
          <li>Set up trigger (schedule, webhook, or event)</li>
          <li>Call ForgeKit {workflow.tool} endpoint</li>
          <li>Deliver output to destination (Slack, email, storage)</li>
        </ol>
      </section>
    </PageShell>
  );
}
