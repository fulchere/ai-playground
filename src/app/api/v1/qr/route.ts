import { createHash } from "node:crypto";
import QRCode from "qrcode";
import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { qrSchema } from "@/lib/schemas/api";
import {
  applyBadgeToPng,
  watermarkMeta,
  watermarkSvgLabel,
} from "@/lib/badge";
import { incrementBadgeImpressions } from "@/lib/stats/public-stats";
import { withPaidRoute } from "@/lib/x402/with-paid-route";
import { X402_PRICES } from "@/lib/x402/prices";

function qrHeaders(opts: {
  contentType: string;
  format: string;
  etag: string;
  watermark: boolean;
  immutable: boolean;
}): HeadersInit {
  const ext = opts.format === "svg" ? "svg" : "png";
  return {
    "Content-Type": opts.contentType,
    "Content-Disposition": `inline; filename="qr.${ext}"`,
    ETag: `"${opts.etag}"`,
    "Cache-Control": opts.immutable
      ? "public, max-age=31536000, immutable"
      : "public, max-age=60",
    "X-Content-Type-Options": "nosniff",
    ...(opts.watermark ? watermarkMeta() : {}),
  };
}

async function renderQr(
  auth: { watermark: boolean },
  data: {
    data: string;
    size: number;
    format: string;
    color?: string;
    background?: string;
  },
  opts?: { immutable?: boolean },
) {
  const { data: payload, size, format, color, background } = data;
  const etag = createHash("sha256")
    .update(
      JSON.stringify({
        payload,
        size,
        format,
        color,
        background,
        watermark: auth.watermark,
      }),
    )
    .digest("hex")
    .slice(0, 32);

  if (format === "svg") {
    let svg = await QRCode.toString(payload, {
      type: "svg",
      width: size,
      color: { dark: color, light: background },
      margin: 2,
    });
    if (auth.watermark) {
      svg = svg.replace(
        "</svg>",
        `${watermarkSvgLabel("Made with ForgeKit")}</svg>`,
      );
      await incrementBadgeImpressions();
    }
    return new Response(svg, {
      headers: qrHeaders({
        contentType: "image/svg+xml",
        format: "svg",
        etag,
        watermark: auth.watermark,
        immutable: Boolean(opts?.immutable),
      }),
    });
  }

  let buffer = await QRCode.toBuffer(payload, {
    width: size,
    color: { dark: color, light: background },
    margin: 2,
  });

  if (auth.watermark) {
    buffer = await applyBadgeToPng(buffer);
    await incrementBadgeImpressions();
  }

  return new Response(new Uint8Array(buffer), {
    headers: qrHeaders({
      contentType: "image/png",
      format: "png",
      etag,
      watermark: auth.watermark,
      immutable: Boolean(opts?.immutable),
    }),
  });
}

export const POST = withPaidRoute(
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
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    return renderQr(auth, parsed.data, { immutable: false });
  },
  {
    price: X402_PRICES.qr,
    description: "ForgeKit QR code generation",
    mimeType: "image/png",
  },
);

export const GET = withPaidRoute(
  "qr",
  async ({ auth, request, x402Paid }) => {
    const url = new URL(request.url);
    const data = url.searchParams.get("data");
    if (!data) return errors.badRequest("data query param required");

    const parsed = qrSchema.safeParse({
      data,
      size: Number(url.searchParams.get("size") ?? 256),
      format: url.searchParams.get("format") ?? "png",
      color: url.searchParams.get("color") ?? undefined,
      background: url.searchParams.get("background") ?? undefined,
    });
    if (!parsed.success) return errors.badRequest(parsed.error.message);

    if (!x402Paid) {
      const usage = await recordUsage(auth, "qr", 1);
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    return renderQr(auth, parsed.data, { immutable: true });
  },
  {
    price: X402_PRICES.qr,
    description: "ForgeKit QR code generation",
    mimeType: "image/png",
  },
  "GET",
);
