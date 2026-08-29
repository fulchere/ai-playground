import { Suspense } from "react";
import type { InternalLink } from "@/lib/pseo/types";
import { RelatedPages } from "@/components/seo/RelatedPages";

export function RelatedPagesSkeleton() {
  return (
    <aside className="mt-12 border-t border-border pt-8" aria-hidden>
      <div className="h-6 w-36 animate-pulse rounded bg-border/50" />
      <ul className="mt-4 space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i} className="h-4 w-56 animate-pulse rounded bg-border/40" />
        ))}
      </ul>
    </aside>
  );
}

export async function RelatedLinksAsync({
  loader,
}: {
  loader: () => Promise<InternalLink[]>;
}) {
  const links = await loader();
  return <RelatedPages links={links} />;
}

export function RelatedLinksSection({
  loader,
}: {
  loader: () => Promise<InternalLink[]>;
}) {
  return (
    <Suspense fallback={<RelatedPagesSkeleton />}>
      <RelatedLinksAsync loader={loader} />
    </Suspense>
  );
}
