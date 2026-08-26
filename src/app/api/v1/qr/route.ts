import QRCode from "qrcode";
import { withApiAuth } from "@/lib/api/middleware";
import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { qrSchema } from "@/lib/schemas/api";
import { watermarkSvgLabel } from "@/lib/watermark";

export const POST = withApiAuth(
  "qr",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = qrSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "qr",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.quotaExceeded();
    }

    const { data, size, format, color, background } = parsed.data;

    if (format === "svg") {
      let svg = await QRCode.toString(data, {
        type: "svg",
        width: size,
        color: { dark: color, light: background },
        margin: 2,
      });
      if (auth.watermark) {
        svg = svg.replace("</svg>", `${watermarkSvgLabel()}</svg>`);
      }
      return new Response(svg, {
        headers: { "Content-Type": "image/svg+xml" },
      });
    }

    const buffer = await QRCode.toBuffer(data, {
      width: size,
      color: { dark: color, light: background },
      margin: 2,
    });

    return new Response(new Uint8Array(buffer), {
      headers: { "Content-Type": "image/png" },
    });
  },
  { x402: true },
);

export const GET = withApiAuth(
  "qr",
  async ({ auth, request, x402Paid }) => {
    const url = new URL(request.url);
    const data = url.searchParams.get("data");
    if (!data) return errors.badRequest("data query param required");

    const parsed = qrSchema.safeParse({
      data,
      size: Number(url.searchParams.get("size") ?? 256),
      format: url.searchParams.get("format") ?? "png",
    });
    if (!parsed.success) return errors.badRequest(parsed.error.message);

    if (!x402Paid) {
      const usage = await recordUsage(auth, "qr", 1);
      if (!usage.ok) return errors.quotaExceeded();
    }

    const buffer = await QRCode.toBuffer(parsed.data.data, {
      width: parsed.data.size,
      margin: 2,
    });

    return new Response(new Uint8Array(buffer), {
      headers: { "Content-Type": "image/png" },
    });
  },
  { x402: true },
);
