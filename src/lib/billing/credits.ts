import { CREDIT_WEIGHTS, type OperationType } from "@/lib/pricing";

export function creditsForOperation(
  operation: OperationType,
  quantity = 1,
): number {
  return CREDIT_WEIGHTS[operation] * quantity;
}
