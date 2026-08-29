"use client";

import dynamic from "next/dynamic";
import type { ApiPlaygroundProps } from "@/components/docs/ApiPlayground";

const ApiPlaygroundImpl = dynamic(
  () =>
    import("@/components/docs/ApiPlayground").then((m) => m.ApiPlayground),
  {
    ssr: false,
    loading: () => (
      <div className="mt-4 min-h-[200px] animate-pulse rounded-lg border border-border bg-card/50" />
    ),
  },
);

export function ApiPlaygroundLazy(props: ApiPlaygroundProps) {
  return <ApiPlaygroundImpl {...props} />;
}
