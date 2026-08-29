"use client";

import dynamic from "next/dynamic";

function PricingSectionSkeleton() {
  return (
    <section className="border-t border-border" aria-hidden>
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto h-10 max-w-md animate-pulse rounded-lg bg-border/50" />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-96 animate-pulse rounded-xl border border-border bg-card/50"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export const PricingSectionLazy = dynamic(
  () =>
    import("@/components/pricing/PricingSection").then((m) => m.PricingSection),
  { loading: () => <PricingSectionSkeleton /> },
);
