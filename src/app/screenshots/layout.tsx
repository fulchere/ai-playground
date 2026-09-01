import type { ReactNode } from "react";

const CDN_ORIGIN = "https://cdn.useforgekit.dev";

export default function ScreenshotsLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <link rel="preconnect" href={CDN_ORIGIN} />
      <link rel="dns-prefetch" href={CDN_ORIGIN} />
      {children}
    </>
  );
}
