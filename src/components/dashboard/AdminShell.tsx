"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

const ADMIN_NAV = [
  { href: "/dashboard/growth", label: "Usage metrics" },
  { href: "/dashboard/admin", label: "Users", exact: true },
  { href: "/dashboard/admin/evidence", label: "Evidence" },
  { href: "/dashboard/admin/fraud", label: "Fraud log" },
  { href: "/dashboard/pseo", label: "pSEO ops" },
] as const;

function isActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    for (const item of ADMIN_NAV) {
      router.prefetch(item.href);
    }
  }, [router]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="lg:flex lg:gap-10">
        <aside className="lg:w-44 lg:shrink-0">
          <p className="ui-label mb-3">Admin</p>
          <nav
            className="flex gap-1 overflow-x-auto border-b border-border pb-3 lg:flex-col lg:overflow-visible lg:border-b-0 lg:pb-0"
            aria-label="Admin sections"
          >
            {ADMIN_NAV.map((item) => {
              const active = isActive(pathname, item.href, "exact" in item && item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  prefetch={true}
                  className={`shrink-0 rounded-md px-3 py-2 text-sm transition-colors duration-150 ${
                    active
                      ? "bg-card font-medium text-foreground"
                      : "text-muted hover:bg-card/60 hover:text-foreground"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <Link
            href="/dashboard"
            className="mt-4 hidden text-sm text-muted transition-colors duration-150 hover:text-foreground lg:block"
          >
            ← My account
          </Link>
        </aside>
        <div className="min-w-0 flex-1 pt-6 lg:pt-0">{children}</div>
      </div>
    </div>
  );
}
