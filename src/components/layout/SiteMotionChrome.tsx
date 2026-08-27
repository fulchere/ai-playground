"use client";

import { usePathname } from "next/navigation";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { ScrollProgress } from "@/components/motion/ScrollProgress";

function isToolRoute(pathname: string | null): boolean {
  return pathname?.startsWith("/tools/") ?? false;
}

/**
 * Skips motion/react chrome on /tools/* for lighter LCP and INP.
 */
export function SiteMotionChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (isToolRoute(pathname)) {
    return <>{children}</>;
  }

  return (
    <MotionProvider>
      <ScrollProgress />
      {children}
    </MotionProvider>
  );
}
