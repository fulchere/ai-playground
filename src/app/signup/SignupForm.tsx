"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AUTH_ERROR_MESSAGES } from "@/lib/auth/auth-errors";
import { SIGNUP_CREDITS } from "@/lib/pricing";
import { isAuthConfigured } from "@/lib/supabase/public-config";
import {
  AuthDivider,
  AuthLegalFooter,
  AuthShell,
} from "@/components/auth/AuthShell";
import { AuthTrustSignals } from "@/components/auth/AuthTrustSignals";
import { EmailAuthForm } from "@/components/auth/EmailAuthForm";
import { GitHubAuthButton } from "@/components/auth/GitHubAuthButton";

type SignupFormProps = {
  initialError?: string | null;
  refParam?: string | null;
};

export function SignupForm({
  initialError = null,
  refParam = null,
}: SignupFormProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const configured = isAuthConfigured();

  useEffect(() => {
    if (!refParam?.trim()) return;
    void fetch(`/api/auth/set-ref?ref=${encodeURIComponent(refParam.trim())}`);
  }, [refParam]);

  return (
    <AuthShell
      title="Start free with ForgeKit"
      subtitle={`${SIGNUP_CREDITS.toLocaleString()} credits to start. No credit card required.`}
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
