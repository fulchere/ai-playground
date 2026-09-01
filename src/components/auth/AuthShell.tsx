import Link from "next/link";
import type { ReactNode } from "react";

type AuthShellProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthShell({ title, subtitle, children, footer }: AuthShellProps) {
  return (
    <div className="mx-auto max-w-md px-4 py-24 sm:px-6">
      <div className="border border-border bg-card p-6 sm:p-8 text-left">
        <h1 className="text-2xl font-semibold tracking-[-0.02em]">{title}</h1>
        <p className="mt-2 text-sm text-muted leading-relaxed">{subtitle}</p>
        <div className="mt-8">{children}</div>
        {footer ? (
          <div className="mt-6 text-sm text-muted text-center">{footer}</div>
        ) : null}
      </div>
    </div>
  );
}

export function AuthDivider() {
  return (
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center" aria-hidden>
        <div className="w-full border-t border-border" />
      </div>
      <p className="relative bg-card px-3 text-center text-xs text-muted mx-auto w-fit">
        or
      </p>
    </div>
  );
}

export function AuthLegalFooter() {
  return (
    <p className="mt-4 text-xs text-muted text-center">
      By continuing, you agree to our{" "}
      <Link href="/terms" className="text-accent hover:underline">
        Terms
      </Link>{" "}
      and{" "}
      <Link href="/privacy" className="text-accent hover:underline">
        Privacy Policy
      </Link>
      .
    </p>
  );
}
