export const WELCOME_DISMISS_PREFIX = "fk_welcome_dismissed";

export function welcomeDismissKey(email: string | null): string {
  return email ? `${WELCOME_DISMISS_PREFIX}:${email}` : WELCOME_DISMISS_PREFIX;
}
