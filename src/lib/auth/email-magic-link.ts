export type MagicLinkIntent = "login" | "signup";

export async function requestMagicLink(
  email: string,
  intent: MagicLinkIntent,
  next = "/dashboard",
): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/auth/magic-link", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, intent, next }),
  });

  if (res.status === 429) {
    return { ok: false, error: "rate_limit" };
  }

  if (!res.ok) {
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: false, error: data.error ?? "send_failed" };
  }

  return { ok: true };
}
