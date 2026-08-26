import type { ReactNode } from "react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import type { InternalLink } from "@/lib/pseo/types";

export type ToolContentShellProps = {
  toolName: string;
  toolSlug: string;
  hubPath: string;
  hubName: string;
  description: string;
  tldr: string;
  relatedLinks?: InternalLink[];
  codeExamples: { node: string; python: string; curl: string };
  faqs: Array<{ question: string; answer: string }>;
  sections: Array<{ title: string; content: ReactNode }>;
  children: ReactNode;
};

export function ToolContentShell({
  toolName,
  toolSlug,
  hubPath,
  hubName,
  description,
  tldr,
  relatedLinks,
  codeExamples,
  faqs,
  sections,
  children,
}: ToolContentShellProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Tools", path: "/tools/screenshot" },
          { name: toolName, path: `/tools/${toolSlug}` },
        ]}
      />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{toolName}</h1>
      <p className="mt-2 text-lg text-muted">{description}</p>
      <p className="mt-4 rounded-lg border border-border bg-card p-4 text-muted">
        <strong className="text-foreground">TL;DR: </strong>{tldr}
      </p>

      {children}

      {sections.map((section) => (
        <section key={section.title} className="mt-8">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          <div className="mt-2 text-muted">{section.content}</div>
        </section>
      ))}

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Code examples</h2>
        <h3 className="mt-4 font-medium">Node.js</h3>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-background p-4 text-xs">{codeExamples.node}</pre>
        <h3 className="mt-4 font-medium">Python</h3>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-background p-4 text-xs">{codeExamples.python}</pre>
        <h3 className="mt-4 font-medium">cURL</h3>
        <pre className="mt-2 overflow-x-auto rounded-lg bg-background p-4 text-xs">{codeExamples.curl}</pre>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">Pricing</h2>
        <p className="mt-2 text-muted">
          250 free credits/month. Paid plans from $19/mo.{" "}
          <Link href="/#pricing" className="text-accent hover:underline">View pricing</Link>.
        </p>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-semibold">FAQ</h2>
        {faqs.map((faq) => (
          <div key={faq.question} className="mt-4">
            <h3 className="font-medium">{faq.question}</h3>
            <p className="mt-1 text-muted">{faq.answer}</p>
          </div>
        ))}
      </section>

      {relatedLinks && relatedLinks.length > 0 && (
        <section className="mt-8">
          <h2 className="text-xl font-semibold">Related</h2>
          <ul className="mt-2 space-y-1">
            <li><Link href={hubPath} className="text-accent hover:underline">{hubName} hub</Link></li>
            {relatedLinks.slice(0, 5).map((l) => (
              <li key={l.href}><Link href={l.href} className="text-muted hover:text-accent">{l.anchorText}</Link></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
