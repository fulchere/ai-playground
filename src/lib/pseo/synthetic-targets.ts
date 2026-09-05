/**
 * Synthetic padding domains from `scripts/pseo/generate-screenshot-targets.mjs`.
 * These are not real sites (NXDOMAIN) — never fire live Browserless captures for them.
 */
export function isSyntheticPseoDomain(domainOrUrl: string): boolean {
  const host =
    domainOrUrl
      .replace(/^https?:\/\//i, "")
      .split("/")[0]
      ?.toLowerCase()
      .replace(/:\d+$/, "") ?? "";
  return host === "example-saas.io" || host.endsWith(".example-saas.io");
}
