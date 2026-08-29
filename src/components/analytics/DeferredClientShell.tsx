"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const AppToaster = dynamic(
  () => import("@/components/ui/sonner").then((m) => m.AppToaster),
  { ssr: false },
);

const Analytics = dynamic(
  () => import("@vercel/analytics/next").then((m) => m.Analytics),
  { ssr: false },
);

const SpeedInsights = dynamic(
  () => import("@vercel/speed-insights/next").then((m) => m.SpeedInsights),
  { ssr: false },
);

function onIdle(callback: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(callback, { timeout: 3000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(callback, 1);
  return () => window.clearTimeout(id);
}

export function DeferredClientShell() {
  const [ready, setReady] = useState(false);

  useEffect(() => onIdle(() => setReady(true)), []);

  if (!ready) return null;

  return (
    <>
      <AppToaster />
      <Analytics />
      <SpeedInsights />
    </>
  );
}
