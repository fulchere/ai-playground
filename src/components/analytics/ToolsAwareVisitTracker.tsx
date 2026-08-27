"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";

const VisitTracker = dynamic(
  () => import("./VisitTracker").then((m) => m.VisitTracker),
  { ssr: false },
);

/**
 * Defers visit analytics on /tools/* to keep the interactive shell lean.
 */
export function ToolsAwareVisitTracker() {
  const pathname = usePathname();
  if (pathname?.startsWith("/tools/")) return null;
  return <VisitTracker />;
}
