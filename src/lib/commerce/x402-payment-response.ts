/** Decode PAYMENT-REQUIRED (base64 JSON) error from a 402 response, if present. */
export function getPaymentRequiredError(response: Response): string | null {
  const raw =
    response.headers.get("PAYMENT-REQUIRED") ??
    response.headers.get("payment-required");
  if (!raw) return null;

  try {
    const decoded = JSON.parse(
      Buffer.from(raw, "base64").toString("utf8"),
    ) as { error?: unknown };
    if (typeof decoded.error === "string" && decoded.error.length > 0) {
      return decoded.error;
    }
  } catch {
    // Not base64 JSON — ignore.
  }

  return null;
}

/** True when the client sent a payment signature (retry after 402). */
export function hasPaymentAttempt(request?: Request): boolean {
  if (!request) return false;
  return Boolean(
    request.headers.get("PAYMENT-SIGNATURE") ||
      request.headers.get("payment-signature") ||
      request.headers.get("X-PAYMENT") ||
      request.headers.get("x-payment"),
  );
}
