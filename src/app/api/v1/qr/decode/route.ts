import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import {
  decodeQrFromBase64,
  decodeQrFromUrl,
} from "@/lib/compute/qr-decode";
import { qrDecodeSchema } from "@/lib/schemas/api";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const POST = withPaidRoute(
  "qrDecode",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = qrDecodeSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "qrDecode",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    try {
      const result = parsed.data.imageBase64
        ? await decodeQrFromBase64(parsed.data.imageBase64)
        : await decodeQrFromUrl(parsed.data.imageUrl!);
      return Response.json(result);
    } catch (e) {
      return errors.badRequest(e instanceof Error ? e.message : "Decode failed");
    }
  },
  {
    price: X402_PRICES.qrDecode,
    description: "ForgeKit QR decode (image → payload)",
    mimeType: "application/json",
  },
);
