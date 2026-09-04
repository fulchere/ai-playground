import { NextResponse } from "next/server";
import type { OperationType } from "@/lib/pricing";
import { creditsForOperation } from "@/lib/billing/credits";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";
import { alertKeyFromBalance } from "@/lib/alerts/usage-alerts";
import { getAvailableCredits } from "@/lib/pricing";

const VALID_OPERATIONS: OperationType[] = [
  "screenshot",
  "pdf",
  "og",
  "qr",
  "linkPreview",
  "jsonValidate",
  "shipPack",
  "shipVerify",
  "moneyAllocate",
  "businessDays",
  "qrDecode",
  "evidencePack",
];

/**
 * Legacy usage recording endpoint. Prefer recordUsage() from @/lib/api/usage in middleware.
 */
export async function POST(request: Request) {
  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  const body = (await request.json()) as {
    userId?: string;
    operation?: OperationType;
    quantity?: number;
    idempotencyKey?: string;
  };

  const { userId, operation, quantity = 1, idempotencyKey } = body;

  if (!userId || !operation || !VALID_OPERATIONS.includes(operation)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const credits = creditsForOperation(operation, quantity);
  const supabase = createServiceClient();

  const { data, error } = await supabase.rpc("deduct_credits", {
    p_user_id: userId,
    p_credits: credits,
    p_operation: operation,
    p_api_key_id: null,
    p_idempotency_key: idempotencyKey ?? null,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const result = data as {
    ok: boolean;
    error?: string;
    credit_balance?: number;
    free_credits_remaining?: number;
    account_type?: string;
    deduplicated?: boolean;
  };

  if (!result.ok) {
    return NextResponse.json(
      { error: result.error ?? "QUOTA_EXCEEDED", code: "QUOTA_EXCEEDED" },
      { status: 429 },
    );
  }

  const creditsRemaining = getAvailableCredits({
    credit_balance: Number(result.credit_balance ?? 0),
    free_credits_remaining: Number(result.free_credits_remaining ?? 0),
    account_type: (result.account_type ?? "free") as "free" | "paid",
  });

  return NextResponse.json({
    ok: true,
    duplicate: Boolean(result.deduplicated),
    creditsRemaining,
    alert: alertKeyFromBalance(creditsRemaining),
  });
}
