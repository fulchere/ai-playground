import type { ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { SIGNUP_CREDITS } from "@/lib/pricing";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { faqPage, jsonLdScript } from "@/lib/seo/schema";
import { ToolHeroImage } from "@/components/tools/ToolHeroImage";
import type { ToolSlug } from "@/lib/tools/hero-assets";
import type { InternalLink } from "@/lib/pseo/types";

const CodeExamplesTabs = dynamic(
  () =>
    import("@/components/tools/CodeExamplesTabs").then((m) => m.CodeExamplesTabs),
  {
    loading: () => (
      <div
        className="tool-workspace mt-4 h-48 animate-pulse border border-border bg-card"
        aria-hidden
      />
    ),
  },
);

export type ToolContentShellProps = {
  toolName: string;
  toolSlug: ToolSlug;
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdScript(faqPage(faqs, `/tools/${toolSlug}`)),
        }}
      />
      <ToolHeroImage slug={toolSlug} />
      <Breadcrumbs
        items={[
          { name: "Home", path: "/" },
          { name: "Tools", path: "/#tools" },
          { name: toolName, path: `/tools/${toolSlug}` },
        ]}
      />
      <h1 className="mt-6 text-2xl font-semibold tracking-[-0.02em] sm:text-3xl">
        {toolName}
      </h1>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted">
        {description}
      </p>
      <p className="mt-2 max-w-2xl text-sm text-muted">{tldr}</p>

      <div className="mt-8 min-h-[28rem]">{children}</div>

      {sections.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="text-xl font-semibold">{section.title}</h2>
          <div className="mt-2 max-w-prose text-muted">{section.content}</div>
        </section>
      ))}

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Code examples</h2>
        <CodeExamplesTabs
          node={codeExamples.node}
          python={codeExamples.python}
          curl={codeExamples.curl}
        />
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">Pricing</h2>
        <p className="mt-2 text-muted">
          {SIGNUP_CREDITS.toLocaleString()} free credits to start. Credit packs from $5.{" "}
          <Link href="/#pricing" className="text-accent hover:underline">
            View pricing
          </Link>
          .
        </p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-semibold">FAQ</h2>
        {faqs.map((faq) => (
          <div key={faq.question} className="mt-4">
            <h3 className="font-medium">{faq.question}</h3>
            <p className="mt-1 text-muted">{faq.answer}</p>
          </div>
        ))}
      </section>

      {relatedLinks && relatedLinks.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-semibold">Related</h2>
          <ul className="mt-2 space-y-1">
            <li>
              <Link href={hubPath} className="text-accent hover:underline">
                {hubName} hub
              </Link>
            </li>
            {relatedLinks.slice(0, 5).map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted hover:text-accent">
                  {l.anchorText}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
