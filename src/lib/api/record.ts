import { recordUsage } from "@/lib/api/usage";
import type { ApiAuthContext } from "@/lib/api/auth";
import type { OperationType } from "@/lib/pricing";

export async function recordUsageIfNeeded(
  auth: ApiAuthContext,
  operation: OperationType,
  x402Paid?: boolean,
  idempotencyKey?: string,
) {
  if (x402Paid || auth.userId === "x402-agent") {
    return { ok: true };
  }
  return recordUsage(auth, operation, 1, idempotencyKey);
}
