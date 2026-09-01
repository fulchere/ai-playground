"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { popoverEnter } from "@/lib/motion";
import { ForgeMark } from "@/components/brand/ForgeMark";
import {
  SiteHeaderAccountPanel,
  SiteHeaderAdminNavLink,
  SiteHeaderAuthRoot,
} from "@/components/layout/SiteHeaderAuthLazy";

const TOOLS = [
  { href: "/tools/screenshot", label: "Screenshot" },
  { href: "/tools/pdf", label: "PDF" },
  { href: "/tools/og", label: "OG Image" },
  { href: "/tools/qr", label: "QR Code" },
  { href: "/tools/link-preview", label: "Link Preview" },
  { href: "/tools/json-validator", label: "JSON Validator" },
];

const NAV_LINK_CLASS =
  "rounded-md px-2 py-2 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function ToolsMenu({ id, onNavigate }: { id: string; onNavigate?: () => void }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        id={`${id}-trigger`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`${id}-menu`}
        className={NAV_LINK_CLASS}
        onClick={() => setOpen((value) => !value)}
      >
        Tools
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            {...popoverEnter}
            id={`${id}-menu`}
            role="menu"
            aria-labelledby={`${id}-trigger`}
            style={{ transformOrigin: "top left" }}
            className="absolute left-0 top-full z-50 w-48 border border-border bg-card pt-2"
          >
            <Link
              href="/#tools"
              role="menuitem"
              className="block px-4 py-2 text-sm text-muted transition-colors duration-150 hover:bg-background hover:text-foreground"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
            >
              All APIs
            </Link>
            {TOOLS.map((tool) => (
              <Link
                key={tool.href}
                href={tool.href}
                role="menuitem"
                prefetch={false}
                className="block px-4 py-2 text-sm transition-colors duration-150 hover:bg-background hover:text-foreground"
                onClick={() => {
                  setOpen(false);
                  onNavigate?.();
                }}
              >
                {tool.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileNav({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <nav
      aria-label="Mobile"
      className="border-t border-border bg-background px-4 py-4 sm:hidden"
    >
      <div className="flex flex-col gap-1 text-sm text-muted">
        <p className="ui-label px-2 pb-1">Tools</p>
        {TOOLS.map((tool) => (
          <Link
            key={tool.href}
            href={tool.href}
            prefetch={false}
            className={NAV_LINK_CLASS}
            onClick={onClose}
          >
            {tool.label}
          </Link>
        ))}
        <Link href="/#tools" className={NAV_LINK_CLASS} onClick={onClose}>
          All APIs
        </Link>
        <hr className="my-2 border-border" />
        <Link href="/#pricing" className={NAV_LINK_CLASS} onClick={onClose}>
          Pricing
        </Link>
        <Link href="/docs" className={NAV_LINK_CLASS} onClick={onClose}>
          Docs
        </Link>
        <SiteHeaderAdminNavLink />
        <Link href="/login" className={NAV_LINK_CLASS} onClick={onClose}>
          Log in
        </Link>
      </div>
    </nav>
  );
}

export function SiteHeader() {
  const toolsMenuId = useId();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <SiteHeaderAuthRoot>
      <header className="sticky top-0 z-50 border-b border-border bg-background">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2 rounded-md font-semibold tracking-tight transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ForgeMark size={20} aria-hidden />
            ForgeKit
          </Link>
          <nav
            aria-label="Primary"
            className="hidden items-center gap-4 text-sm text-muted sm:flex"
          >
            <ToolsMenu id={toolsMenuId} />
            <Link href="/#pricing" className={NAV_LINK_CLASS}>
              Pricing
            </Link>
            <Link href="/docs" className={NAV_LINK_CLASS}>
              Docs
            </Link>
            <SiteHeaderAdminNavLink />
          </nav>
          <div className="flex items-center gap-2">
            <SiteHeaderAccountPanel />
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-border text-sm text-muted sm:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((value) => !value)}
            >
              <span className="sr-only">Menu</span>
              {mobileOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>
        <div id="mobile-nav">
          <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
        </div>
      </header>
    </SiteHeaderAuthRoot>
  );
}
