"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AUTH_ERROR_MESSAGES } from "@/lib/auth/auth-errors";
import { safeInternalPath } from "@/lib/auth/safe-internal-path";
import { isAuthConfigured } from "@/lib/supabase/public-config";
import { AuthDivider, AuthShell } from "@/components/auth/AuthShell";
import { EmailAuthForm } from "@/components/auth/EmailAuthForm";
import { GitHubAuthButton } from "@/components/auth/GitHubAuthButton";

export function LoginForm() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const nextPath = safeInternalPath(searchParams.get("next"));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    errorParam ? (AUTH_ERROR_MESSAGES[errorParam] ?? "Sign-in failed.") : null,
  );
  const configured = isAuthConfigured();

  return (
    <AuthShell
      title="Log in to ForgeKit"
      subtitle="Access your API keys, usage dashboard, and billing."
      footer={
        <>
          No account?{" "}
          <Link href="/signup" className="text-accent hover:underline">
            Sign up free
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
        intent="login"
        nextPath={nextPath}
        disabled={!configured || loading}
        onError={setError}
      />

      <AuthDivider />

      <GitHubAuthButton
        nextPath={nextPath}
        configured={configured}
        loading={loading}
        onLoadingChange={setLoading}
        onError={setError}
      />
    </AuthShell>
  );
}
