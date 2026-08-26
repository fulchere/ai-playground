"use client";

import dynamic from "next/dynamic";
import type { ToolShellProps } from "@/components/tools/ToolShell";

const ToolShell = dynamic(
  () => import("@/components/tools/ToolShell").then((m) => m.ToolShell),
  { ssr: false, loading: () => <div className="p-12 text-center text-muted">Loading tool…</div> },
);

export function ToolPage(props: ToolShellProps) {
  return <ToolShell {...props} />;
}
