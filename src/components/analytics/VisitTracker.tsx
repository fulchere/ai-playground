"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { shouldTrackVisitPath } from "@/lib/analytics/visits";

export function VisitTracker() {
  const pathname = usePathname();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname) return;
    if (lastSent.current === pathname) return;
    lastSent.current = pathname;
    if (!shouldTrackVisitPath(pathname)) return;

    const referrer = typeof document !== "undefined" ? document.referrer : "";
    void fetch("/api/analytics/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      keepalive: true,
      body: JSON.stringify({ path: pathname, referrer }),
    }).catch(() => {});
  }, [pathname]);

  return null;
}
