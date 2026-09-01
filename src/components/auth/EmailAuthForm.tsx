"use client";

import { useState } from "react";
import { requestMagicLink, type MagicLinkIntent } from "@/lib/auth/email-magic-link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ERROR_MESSAGES: Record<string, string> = {
  rate_limit: "Too many sign-in attempts. Try again in an hour.",
  send_failed: "Could not send sign-in link. Please try again.",
};

type EmailAuthFormProps = {
  intent: MagicLinkIntent;
  nextPath: string;
  disabled?: boolean;
  onError: (message: string | null) => void;
};

export function EmailAuthForm({
  intent,
  nextPath,
  disabled = false,
  onError,
}: EmailAuthFormProps) {
  const [email, setEmail] = useState("");
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onError(null);
    setLoading(true);
    try {
      const result = await requestMagicLink(email, intent, nextPath);
      if (!result.ok) {
        onError(
          ERROR_MESSAGES[result.error ?? "send_failed"] ??
            "Could not send sign-in link.",
        );
        return;
      }
      setSentEmail(email.trim().toLowerCase());
    } finally {
      setLoading(false);
    }
  }

  if (sentEmail) {
    return (
      <div role="status">
        <div className="border border-accent/30 bg-accent-muted/30 p-4">
          <p className="text-sm font-medium text-accent">Check your email</p>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            We sent a sign-in link to{" "}
            <span className="text-foreground">{sentEmail}</span>. Open it on this
            device. The link expires in 1 hour.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4 w-full"
          onClick={() => {
            setSentEmail(null);
            setEmail("");
          }}
        >
          Use a different email
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)} aria-busy={loading}>
      <div>
        <Label htmlFor="auth-email">Email</Label>
        <Input
          id="auth-email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          className="mt-1.5"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={loading || disabled}
          required
        />
      </div>
      <Button
        type="submit"
        className="w-full"
        disabled={loading || disabled || !email.trim()}
      >
        {loading ? "Sending…" : "Continue with email"}
      </Button>
    </form>
  );
}
