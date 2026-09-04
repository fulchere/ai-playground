import { track } from "@vercel/analytics";

export type GrowthEvent =
  | "badge_impression"
  | "badge_click"
  | "badge_landing_view"
  | "docs_playground_run"
  | "docs_copy_curl"
  | "docs_signup_click"
  | "share_result_created"
  | "referral_link_copied"
  | "signup_completed"
  | "first_api_call"
  | "dashboard_welcome_impression"
  | "dashboard_welcome_copy_curl"
  | "dashboard_welcome_copy_key"
  | "dashboard_welcome_dismiss"
  | "dashboard_copy_key"
  | "upgrade_started"
  | "comparison_cta_view"
  | "comparison_cta_click"
  | "alternative_cta_view"
  | "alternative_cta_click"
  | "integration_cta_view"
  | "integration_cta_click"
  | "utility_cta_view"
  | "utility_cta_click"
  | "screenshot_cta_view"
  | "screenshot_cta_click"
  | "aep_upsell_click";

export function trackGrowthEvent(
  name: GrowthEvent,
  properties?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined") return;
  track(name, properties);
}
