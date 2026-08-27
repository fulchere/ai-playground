/** Common disposable / temp-mail domains (subset — extend as needed). */
const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "tempmail.com",
  "temp-mail.org",
  "throwaway.email",
  "yopmail.com",
  "sharklasers.com",
  "grr.la",
  "guerrillamailblock.com",
  "dispostable.com",
  "maildrop.cc",
  "trashmail.com",
  "10minutemail.com",
  "getnada.com",
  "fakeinbox.com",
  "mintemail.com",
  "emailondeck.com",
  "tempail.com",
]);

export function isDisposableEmailDomain(email: string | null | undefined): boolean {
  if (!email) return false;
  const at = email.lastIndexOf("@");
  if (at === -1) return false;
  const domain = email.slice(at + 1).toLowerCase();
  return DISPOSABLE_DOMAINS.has(domain);
}

export function isGithubNoreplyEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.toLowerCase().endsWith("@users.noreply.github.com");
}
