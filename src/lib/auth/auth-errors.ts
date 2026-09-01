export const AUTH_ERROR_MESSAGES: Record<string, string> = {
  config: "Authentication is not configured on this deployment.",
  auth: "Sign-in failed. Please try again.",
  rate_limit: "Too many sign-in attempts. Try again in an hour.",
  expired: "This sign-in link has expired. Request a new one.",
  invalid_link:
    "This sign-in link is invalid or was opened on a different device. Request a new one.",
};
