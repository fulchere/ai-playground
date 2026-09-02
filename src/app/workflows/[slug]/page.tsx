import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PageShell } from "@/components/seo/PageShell";
import { RelatedLinksSection } from "@/components/pseo/RelatedLinksSection";
import { UtilityCta } from "@/components/pseo/UtilityCta";
import { buildMetadata } from "@/lib/seo/metadata";
import { howTo, faqPage, jsonLdScript } from "@/lib/seo/schema";
import { getWorkflowLinks } from "@/lib/pseo/links";
import { WORKFLOW_FAQS, WORKFLOW_TEMPLATES, workflowCodeExamples } from "@/lib/pseo/templates";

type Props = { params: Promise<{ slug: string }> };

const WORKFLOW_STEPS = [
  "Configure ForgeKit API key",
  "Set up trigger (schedule, webhook, or event)",
  "Call ForgeKit endpoint with your payload",
  "Deliver output to destination (Slack, email, storage)",
];

const TOOL_MAP = {
  screenshot: "screenshot",
  pdf: "pdf",
  qr: "qr",
} as const;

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

  const utility = TOOL_MAP[workflow.tool as keyof typeof TOOL_MAP] ?? "screenshot";
  const examples = workflowCodeExamples(slug, workflow.tool);
  const faqs = WORKFLOW_FAQS[slug] ?? [];
  const schema = [
    howTo({
      name: workflow.title,
      description: `Automate ${workflow.tool} tasks with ForgeKit API and async jobs.`,
      path: `/workflows/${slug}`,
      steps: WORKFLOW_STEPS.map((step) => step.replace("endpoint", `${workflow.tool} endpoint`)),
    }),
    ...(faqs.length ? [faqPage(faqs, `/workflows/${slug}`)] : []),
  ];

  return (
    <PageShell
      breadcrumbs={[
        { name: "Home", path: "/" },
        { name: "Workflows", path: "/workflows" },
        { name: workflow.title, path: `/workflows/${slug}` },
      ]}
      title={workflow.title}
      tldr={`Automate ${workflow.tool} tasks with ForgeKit API and async jobs.`}
      lastVerified="2026-09-02"
      schemaScript={jsonLdScript(schema)}
      relatedLinksSlot={<RelatedLinksSection loader={() => getWorkflowLinks(slug)} />}
    >
      <section>
        <h2>Steps</h2>
        <ol>
          {WORKFLOW_STEPS.map((step) => (
            <li key={step}>{step.replace("endpoint", `${workflow.tool} endpoint`)}</li>
          ))}
        </ol>
      </section>

      <section className="mt-8">
        <h2>Node.js example</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{examples.node}</pre>
      </section>

      <section className="mt-8">
        <h2>Python example</h2>
        <pre className="overflow-x-auto rounded-lg bg-background p-4 text-xs">{examples.python}</pre>
      </section>

      <section className="mt-8">
        <h2>Related integrations</h2>
        <p className="text-sm text-muted">
          Connect this workflow to your stack via our integration guides — Zapier for no-code,
          Next.js or FastAPI for custom apps, or MCP for AI agents.
        </p>
      </section>

      {faqs.length > 0 && (
        <section className="mt-8">
          <h2>FAQ</h2>
          {faqs.map((faq) => (
            <div key={faq.question} className="mt-4">
              <h3 className="text-base font-semibold">{faq.question}</h3>
              <p className="mt-1 text-muted">{faq.answer}</p>
            </div>
          ))}
        </section>
      )}

      <UtilityCta utility={utility} refTag="workflow" />
    </PageShell>
  );
}
