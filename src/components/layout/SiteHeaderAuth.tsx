"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";
import { isAuthConfigured } from "@/lib/auth/config";

type AuthState = {
  signedIn: boolean | null;
  email: string | null;
  isAdmin: boolean;
};

const HeaderAuthContext = createContext<AuthState>({
  signedIn: null,
  email: null,
  isAdmin: false,
});

function useHeaderAuthState(): AuthState {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!isAuthConfigured()) {
      setSignedIn(false);
      return;
    }

    let cancelled = false;
    fetch("/api/auth/status")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        const user = data?.user ?? null;
        setSignedIn(Boolean(user));
        setEmail(user?.email ?? null);
        setIsAdmin(user?.isAdmin === true);
      })
      .catch(() => {
        if (!cancelled) setSignedIn(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { signedIn, email, isAdmin };
}

export function HeaderAuthProvider({ children }: { children: React.ReactNode }) {
  const value = useHeaderAuthState();
  return (
    <HeaderAuthContext.Provider value={value}>{children}</HeaderAuthContext.Provider>
  );
}

function useHeaderAuth() {
  return useContext(HeaderAuthContext);
}

const ADMIN_LINK_CLASS =
  "rounded-md px-2 py-2 transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export function SiteHeaderAdminNavLink() {
  const { isAdmin } = useHeaderAuth();
  if (!isAdmin) return null;
  return (
    <Link href="/dashboard/growth" className={ADMIN_LINK_CLASS}>
      Admin
    </Link>
  );
}

export function SiteHeaderAccountPanel() {
  const { signedIn, email, isAdmin } = useHeaderAuth();

  return (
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
              className="min-h-11 px-2 text-sm text-muted transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              Sign out
            </button>
          </form>
        </>
      ) : signedIn === false ? (
        <>
          <Link
            href="/login"
            className="text-sm text-muted transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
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
      ) : (
        <div className="h-8 w-24 animate-pulse rounded-md bg-border/40" />
      )}
    </div>
  );
}
