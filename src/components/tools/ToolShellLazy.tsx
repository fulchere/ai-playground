"use client";

import dynamic from "next/dynamic";
import type { ToolShellProps } from "./ToolShell";

const ToolShell = dynamic(
  () => import("./ToolShell").then((m) => m.ToolShell),
  {
    ssr: false,
    loading: () => <div className="p-8 text-center text-muted">Loading tool…</div>,
  },
);

export function ToolShellLazy(props: ToolShellProps) {
  return <ToolShell {...props} />;
}
