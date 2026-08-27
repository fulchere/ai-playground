import type { ReactNode } from "react";

/**
 * Tool hubs use a lightweight shell: no motion chrome, deferred visit tracking
 * (see SiteMotionChrome + ToolsAwareVisitTracker in root layout).
 */
export default function ToolsLayout({ children }: { children: ReactNode }) {
  return children;
}
