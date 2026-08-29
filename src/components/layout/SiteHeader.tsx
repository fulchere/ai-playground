"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { popoverEnter } from "@/lib/motion";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { ForgeMark } from "@/components/brand/ForgeMark";

const TOOLS = [
  { href: "/tools/screenshot", label: "Screenshot" },
  { href: "/tools/pdf", label: "PDF" },
  { href: "/tools/og", label: "OG Image" },
  { href: "/tools/qr", label: "QR Code" },
  { href: "/tools/link-preview", label: "Link Preview" },
  { href: "/tools/json-validator", label: "JSON Validator" },
];

export function SiteHeader() {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setSignedIn(false);
      return;
    }

    const supabase = createClient();

    void supabase.auth.getUser().then(({ data }) => {
      setSignedIn(Boolean(data.user));
      setEmail(data.user?.email ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session?.user));
      setEmail(session?.user?.email ?? null);
      if (!session?.user) setIsAdmin(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (signedIn !== true) {
      setIsAdmin(false);
      return;
    }

    let cancelled = false;
    fetch("/api/dashboard/admin")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled) setIsAdmin(data?.isAdmin === true);
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });

    return () => {
      cancelled = true;
    };
  }, [signedIn]);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-semibold tracking-tight transition-colors duration-150 hover:text-foreground"
        >
          <ForgeMark size={20} aria-hidden />
          ForgeKit
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-muted sm:flex">
          <div
            className="relative"
            onMouseEnter={() => setToolsOpen(true)}
            onMouseLeave={() => setToolsOpen(false)}
          >
            <Link
              href="#tools"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Tools
            </Link>
            <AnimatePresence>
              {toolsOpen && (
                <motion.div
                  {...popoverEnter}
                  style={{ transformOrigin: "top left" }}
                  className="absolute left-0 top-full z-50 mt-2 w-48 border border-border bg-card py-1"
                >
                  {TOOLS.map((tool) => (
                    <Link
                      key={tool.href}
                      href={tool.href}
                      className="block px-4 py-2 text-sm transition-colors duration-150 hover:bg-background hover:text-foreground"
                    >
                      {tool.label}
                    </Link>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link href="#pricing" className="transition-colors duration-150 hover:text-foreground">
            Pricing
          </Link>
          <Link href="/docs" className="transition-colors duration-150 hover:text-foreground">
            Docs
          </Link>
          {isAdmin ? (
            <Link
              href="/dashboard/growth"
              className="transition-colors duration-150 hover:text-foreground"
            >
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="flex items-center gap-3">
          {signedIn === true ? (
            <>
              <p className="hidden max-w-[12rem] truncate text-sm text-muted sm:block">
                {email}
              </p>
              {isAdmin ? (
                <Link
                  href="/dashboard/growth"
                  className="text-sm text-muted transition-colors duration-150 hover:text-foreground sm:hidden"
                >
                  Admin
                </Link>
              ) : null}
              <Link
                href="/dashboard"
                className="btn-primary pressable inline-flex rounded-md px-3.5 py-1.5 text-sm font-medium"
              >
                My account
              </Link>
              <form action="/auth/signout" method="POST">
                <button
                  type="submit"
                  className="text-sm text-muted transition-colors duration-150 hover:text-foreground"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : signedIn === false ? (
            <>
              <Link
                href="/login"
                className="hidden text-sm text-muted transition-colors duration-150 hover:text-foreground sm:inline"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="btn-primary pressable inline-flex rounded-md px-3.5 py-1.5 text-sm font-medium"
              >
                Start free
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
}
