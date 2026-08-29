import type { ReactNode } from "react";
import { Breadcrumbs, type BreadcrumbItem } from "./Breadcrumbs";
import { RelatedPages } from "./RelatedPages";
import { FreshnessBadge } from "./FreshnessBadge";
import type { InternalLink } from "@/lib/pseo/types";

export type PageShellProps = {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  tldr?: string;
  lastVerified?: string;
  children: ReactNode;
  relatedLinks?: InternalLink[];
  relatedLinksSlot?: ReactNode;
  schemaScript?: string;
  demo?: ReactNode;
};

export function PageShell({
  breadcrumbs,
  title,
  tldr,
  lastVerified,
  children,
  relatedLinks,
  relatedLinksSlot,
  schemaScript,
  demo,
}: PageShellProps) {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {schemaScript && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaScript }}
        />
      )}
      <Breadcrumbs items={breadcrumbs} />
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.02em] sm:text-4xl">{title}</h1>
        {lastVerified && (
          <div className="mt-2">
            <FreshnessBadge date={lastVerified} label="Last verified" />
          </div>
        )}
        {tldr && (
          <p className="mt-3 max-w-prose text-[15px] leading-relaxed text-muted">{tldr}</p>
        )}
      </header>
      {demo && <div className="mt-8">{demo}</div>}
      <div className="prose prose-invert mt-8 max-w-prose">{children}</div>
      {relatedLinksSlot ??
        (relatedLinks && relatedLinks.length > 0 ? (
          <RelatedPages links={relatedLinks} />
        ) : null)}
    </article>
  );
}
