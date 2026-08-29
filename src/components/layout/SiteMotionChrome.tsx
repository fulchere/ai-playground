"use client";

import { usePathname } from "next/navigation";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";

function isLightRoute(pathname: string | null): boolean {
  if (!pathname) return false;
  return (
    pathname.startsWith("/tools/") ||
    pathname.startsWith("/docs") ||
    pathname.startsWith("/dashboard")
  );
}

/**
 * Skips motion/react chrome on tool, docs, and dashboard routes for lighter LCP and INP.
 */
export function SiteMotionChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (isLightRoute(pathname)) {
    return <>{children}</>;
  }

  return (
    <MotionProvider>
      <ScrollProgress />
      {children}
    </MotionProvider>
  );
}
