"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signInWithGitHub } from "@/lib/auth/github-oauth";
import { FREE_TIER_CREDITS } from "@/lib/pricing";
import { isAuthConfigured } from "@/lib/supabase/public-config";
import { Button } from "@/components/ui/button";

const ERROR_MESSAGES: Record<string, string> = {
  config: "Authentication is not configured on this deployment.",
  auth: "GitHub sign-up failed. Please try again.",
};

export function SignupForm() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const refParam = searchParams.get("ref");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    errorParam ? (ERROR_MESSAGES[errorParam] ?? "Sign-up failed.") : null,
  );
  const configured = isAuthConfigured();

  useEffect(() => {
    if (!refParam?.trim()) return;
    void fetch(`/api/auth/set-ref?ref=${encodeURIComponent(refParam.trim())}`);
  }, [refParam]);

  async function handleSignUp() {
    if (!configured) {
      setError(ERROR_MESSAGES.config);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await signInWithGitHub("/dashboard");
      if (authError) setError(authError.message);
    } catch {
      setError(ERROR_MESSAGES.config);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Start free with ForgeKit</h1>
      <p className="mt-2 text-muted">
        {FREE_TIER_CREDITS.toLocaleString()} credits per month. No credit card required.
      </p>
      {(error || !configured) && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
          {error ?? ERROR_MESSAGES.config}
        </p>
      )}
      <Button
        className="mt-8 w-full"
        onClick={handleSignUp}
        disabled={loading || !configured}
      >
        {loading ? "Redirecting…" : "Sign up with GitHub"}
      </Button>
      <p className="mt-6 text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="text-accent hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
