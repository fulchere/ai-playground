export function safeInternalPath(
  raw: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!raw?.startsWith("/") || raw.startsWith("//")) return fallback;
  if (raw === "/login" || raw === "/signup" || raw.startsWith("/auth/")) {
    return fallback;
  }
  return raw;
}
