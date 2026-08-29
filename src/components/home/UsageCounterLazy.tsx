"use client";

import dynamic from "next/dynamic";

function UsageCounterSkeleton() {
  return (
    <div
      className="mt-6 flex flex-wrap gap-6 font-mono text-sm"
      aria-hidden
    >
      <div className="h-4 w-36 animate-pulse rounded bg-border/50" />
      <div className="h-4 w-44 animate-pulse rounded bg-border/40" />
    </div>
  );
}

export const UsageCounterLazy = dynamic(
  () =>
    import("@/components/home/UsageCounter").then((m) => m.UsageCounter),
  { loading: () => <UsageCounterSkeleton /> },
);
