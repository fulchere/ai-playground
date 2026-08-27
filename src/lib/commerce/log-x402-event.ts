import { after } from "next/server";
import type { OperationType } from "@/lib/pricing";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

export type X402EventType = "challenge" | "settled" | "failed";

export type LogX402EventInput = {
  operation: OperationType | "discovery";
  routePath: string;
  eventType: X402EventType;
  amountUsdcMicro?: number | null;
  httpStatus?: number;
  errorMessage?: string | null;
  idempotencyKey?: string | null;
  network?: string;
};

export function logX402Event(input: LogX402EventInput): void {
  if (!isSupabaseServiceConfigured()) return;

  after(async () => {
    try {
      const supabase = createServiceClient();
      await supabase.from("x402_events").insert({
        operation: input.operation,
        route_path: input.routePath,
        event_type: input.eventType,
        amount_usdc_micro: input.amountUsdcMicro ?? null,
        network: input.network ?? "eip155:8453",
        http_status: input.httpStatus ?? null,
        error_message: input.errorMessage ?? null,
        idempotency_key: input.idempotencyKey ?? null,
      });
    } catch (err) {
      console.error("[x402_events] log failed", err);
    }
  });
}

export function inspectX402Response(
  response: Response,
  ctx: {
    operation: OperationType | "discovery";
    routePath: string;
    amountUsdcMicro: number;
    settled: boolean;
  },
): void {
  const status = response.status;

  if (status === 402) {
    logX402Event({
      operation: ctx.operation,
      routePath: ctx.routePath,
      eventType: "challenge",
      httpStatus: 402,
    });
    return;
  }

  if (ctx.settled && status >= 200 && status < 300) {
    logX402Event({
      operation: ctx.operation,
      routePath: ctx.routePath,
      eventType: "settled",
      amountUsdcMicro: ctx.amountUsdcMicro,
      httpStatus: status,
    });
    return;
  }

  if (status >= 400) {
    logX402Event({
      operation: ctx.operation,
      routePath: ctx.routePath,
      eventType: "failed",
      httpStatus: status,
      errorMessage: `HTTP ${status}`,
    });
  }
}
