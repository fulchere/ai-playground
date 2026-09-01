import { SIGNUP_CREDITS } from "@/lib/pricing";

export function AuthTrustSignals() {
  return (
    <ul className="mt-4 space-y-1 text-xs text-muted text-left">
      <li>{SIGNUP_CREDITS.toLocaleString()} credits to start</li>
      <li>No credit card required</li>
      <li>API key ready in under a minute</li>
    </ul>
  );
}
