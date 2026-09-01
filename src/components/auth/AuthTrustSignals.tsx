import { FREE_TIER_CREDITS } from "@/lib/pricing";

export function AuthTrustSignals() {
  return (
    <ul className="mt-4 space-y-1 text-xs text-muted text-left">
      <li>{FREE_TIER_CREDITS.toLocaleString()} credits per month</li>
      <li>No credit card required</li>
      <li>API key ready in under a minute</li>
    </ul>
  );
}
