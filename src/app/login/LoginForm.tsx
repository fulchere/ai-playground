"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signInWithGitHub } from "@/lib/auth/github-oauth";
import { isAuthConfigured } from "@/lib/supabase/public-config";
import { Button } from "@/components/ui/button";

const ERROR_MESSAGES: Record<string, string> = {
  config: "Authentication is not configured on this deployment.",
  auth: "GitHub sign-in failed. Please try again.",
};

export function LoginForm() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const nextParam = searchParams.get("next");
  const nextPath =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    errorParam ? (ERROR_MESSAGES[errorParam] ?? "Sign-in failed.") : null,
  );
  const configured = isAuthConfigured();

  async function handleSignIn() {
    if (!configured) {
      setError(ERROR_MESSAGES.config);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await signInWithGitHub(nextPath);
      if (authError) setError(authError.message);
    } catch {
      setError(ERROR_MESSAGES.config);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">Log in to ForgeKit</h1>
      <p className="mt-2 text-muted">
        Access your API keys, usage dashboard, and billing.
      </p>
      {(error || !configured) && (
        <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400">
          {error ?? ERROR_MESSAGES.config}
        </p>
      )}
      <Button
        className="mt-8 w-full"
        onClick={handleSignIn}
        disabled={loading || !configured}
      >
        {loading ? "Redirecting…" : "Continue with GitHub"}
      </Button>
      <p className="mt-6 text-sm text-muted">
        No account?{" "}
        <Link href="/signup" className="text-accent hover:underline">
          Sign up free
        </Link>
      </p>
    </div>
  );
}
