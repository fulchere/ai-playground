"use client";

import dynamic from "next/dynamic";
import type { ToolShellProps } from "./ToolShell";

const ToolShell = dynamic(
  () => import("./ToolShell").then((m) => m.ToolShell),
  {
    ssr: false,
    loading: () => (
      <div
        className="tool-workspace min-h-[28rem] animate-pulse border border-border bg-card p-6"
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

export function ToolShellLazy(props: ToolShellProps) {
  return <ToolShell {...props} />;
}
