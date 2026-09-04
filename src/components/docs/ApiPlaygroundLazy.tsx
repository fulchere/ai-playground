"use client";

import dynamic from "next/dynamic";
import type { ApiPlaygroundProps } from "@/components/docs/ApiPlayground";

const ApiPlaygroundImpl = dynamic(
  () =>
    import("@/components/docs/ApiPlayground").then((m) => m.ApiPlayground),
  {
    ssr: false,
    loading: () => (
      <div
        className="tool-workspace mt-4 min-h-[28rem] animate-pulse border border-border bg-card p-6"
        aria-busy="true"
        aria-label="Loading API playground"
      >
        <div className="h-4 w-1/3 rounded bg-border" />
        <div className="mt-6 h-10 w-full rounded bg-border" />
        <div className="mt-4 h-10 w-full rounded bg-border" />
        <div className="mt-4 h-10 w-full rounded bg-border" />
        <div className="mt-6 h-10 w-32 rounded bg-border" />
      </div>
    ),
  },
);

export function ApiPlaygroundLazy(props: ApiPlaygroundProps) {
  return <ApiPlaygroundImpl {...props} />;
}
