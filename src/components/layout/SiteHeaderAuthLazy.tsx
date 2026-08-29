"use client";

import dynamic from "next/dynamic";

const HeaderAuthProvider = dynamic(
  () =>
    import("@/components/layout/SiteHeaderAuth").then((m) => m.HeaderAuthProvider),
  { ssr: false },
);

const SiteHeaderAdminNavLink = dynamic(
  () =>
    import("@/components/layout/SiteHeaderAuth").then((m) => m.SiteHeaderAdminNavLink),
  { ssr: false, loading: () => null },
);

const SiteHeaderAccountPanel = dynamic(
  () =>
    import("@/components/layout/SiteHeaderAuth").then((m) => m.SiteHeaderAccountPanel),
  {
    ssr: false,
    loading: () => (
      <div className="h-8 w-24 animate-pulse rounded-md bg-border/40" />
    ),
  },
);

export function SiteHeaderAuthRoot({ children }: { children: React.ReactNode }) {
  return <HeaderAuthProvider>{children}</HeaderAuthProvider>;
}

export { SiteHeaderAdminNavLink, SiteHeaderAccountPanel };
