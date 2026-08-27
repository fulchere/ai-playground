"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ADMIN_NAV = [
  { href: "/dashboard/admin", label: "Users", exact: true },
  { href: "/dashboard/admin/fraud", label: "Fraud log" },
  { href: "/dashboard/growth", label: "Growth metrics" },
  { href: "/dashboard/pseo", label: "pSEO ops" },
] as const;

function isActive(pathname: string, href: string, exact?: boolean): boolean {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="mx-auto flex max-w-6xl gap-10 px-4 py-12 sm:px-6">
      <aside className="w-44 shrink-0">
        <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-muted">
          Admin
        </p>
        <nav className="flex flex-col border-l border-border" aria-label="Admin sections">
          {ADMIN_NAV.map((item) => {
            const active = isActive(pathname, item.href, "exact" in item && item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`border-l-2 py-2 pl-3 text-sm transition-colors duration-150 ${
                  active
                    ? "-ml-px border-accent text-foreground"
                    : "-ml-px border-transparent text-muted hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/dashboard"
          className="mt-8 block text-sm text-muted transition-colors duration-150 hover:text-foreground"
        >
          ← My account
        </Link>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
