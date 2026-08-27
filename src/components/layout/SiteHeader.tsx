"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { popoverEnter } from "@/lib/motion";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const TOOLS = [
  { href: "/tools/screenshot", label: "Screenshot" },
  { href: "/tools/pdf", label: "PDF" },
  { href: "/tools/og", label: "OG Image" },
  { href: "/tools/qr", label: "QR Code" },
  { href: "/tools/link-preview", label: "Link Preview" },
  { href: "/tools/json-validator", label: "JSON Validator" },
];

type HeaderUser = {
  email: string | null;
  createdAt: string | null;
};

function formatCreatedAt(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function SiteHeader() {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [user, setUser] = useState<HeaderUser | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();

    function applyUser(authUser: {
      email?: string | null;
      created_at?: string;
    } | null) {
      if (!authUser) {
        setUser(null);
        return;
      }
      setUser({
        email: authUser.email ?? null,
        createdAt: authUser.created_at ?? null,
      });
    }

    void supabase.auth.getUser().then(({ data }) => {
      applyUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="font-semibold tracking-tight transition-colors duration-150 hover:text-foreground"
        >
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
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="min-w-0 max-w-[10rem] text-right sm:max-w-[14rem]">
                <p className="truncate text-xs text-foreground sm:text-sm">
                  {user.email ?? "Signed in"}
                </p>
                {user.createdAt ? (
                  <p className="truncate text-[10px] text-muted sm:text-xs">
                    Joined {formatCreatedAt(user.createdAt)}
                  </p>
                ) : null}
              </div>
              <form action="/auth/signout" method="POST">
                <button
                  type="submit"
                  className="btn-primary pressable inline-flex rounded-md px-3.5 py-1.5 text-sm font-medium"
                >
                  Sign out
                </button>
              </form>
            </>
          ) : (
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
          )}
        </div>
      </div>
    </header>
  );
}
