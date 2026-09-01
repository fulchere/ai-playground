"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AUTH_ERROR_MESSAGES } from "@/lib/auth/auth-errors";
import { FREE_TIER_CREDITS } from "@/lib/pricing";
import { isAuthConfigured } from "@/lib/supabase/public-config";
import {
  AuthDivider,
  AuthLegalFooter,
  AuthShell,
} from "@/components/auth/AuthShell";
import { AuthTrustSignals } from "@/components/auth/AuthTrustSignals";
import { EmailAuthForm } from "@/components/auth/EmailAuthForm";
import { GitHubAuthButton } from "@/components/auth/GitHubAuthButton";

export function SignupForm() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const refParam = searchParams.get("ref");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    errorParam ? (AUTH_ERROR_MESSAGES[errorParam] ?? "Sign-up failed.") : null,
  );
  const configured = isAuthConfigured();

  useEffect(() => {
    if (!refParam?.trim()) return;
    void fetch(`/api/auth/set-ref?ref=${encodeURIComponent(refParam.trim())}`);
  }, [refParam]);

  return (
    <AuthShell
      title="Start free with ForgeKit"
      subtitle={`${FREE_TIER_CREDITS.toLocaleString()} credits per month. No credit card required.`}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </>
      }
    >
      {(error || !configured) && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-400"
        >
          {error ?? AUTH_ERROR_MESSAGES.config}
        </p>
      )}

      <EmailAuthForm
        intent="signup"
        nextPath="/dashboard"
        disabled={!configured || loading}
        onError={setError}
      />

      <AuthTrustSignals />

      <AuthDivider />

      <GitHubAuthButton
        nextPath="/dashboard"
        configured={configured}
        loading={loading}
        onLoadingChange={setLoading}
        onError={setError}
      />

      <AuthLegalFooter />
    </AuthShell>
  );
}
