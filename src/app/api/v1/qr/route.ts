import QRCode from "qrcode";
import { withApiAuth } from "@/lib/api/middleware";
import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { qrSchema } from "@/lib/schemas/api";
import {
  applyBadgeToPng,
  watermarkMeta,
  watermarkSvgLabel,
} from "@/lib/badge";
import { incrementBadgeImpressions } from "@/lib/stats/public-stats";

async function renderQr(
  auth: { watermark: boolean },
  data: {
    data: string;
    size: number;
    format: string;
    color?: string;
    background?: string;
  },
) {
  const { data: payload, size, format, color, background } = data;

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
      headers: {
        "Content-Type": "image/svg+xml",
        ...(auth.watermark ? watermarkMeta() : {}),
      },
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
    headers: {
      "Content-Type": "image/png",
      ...(auth.watermark ? watermarkMeta() : {}),
    },
  });
}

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
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    return renderQr(auth, parsed.data);
  },
  { x402: true, allowAnonymous: true },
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
      color: url.searchParams.get("color") ?? undefined,
      background: url.searchParams.get("background") ?? undefined,
    });
    if (!parsed.success) return errors.badRequest(parsed.error.message);

    if (!x402Paid) {
      const usage = await recordUsage(auth, "qr", 1);
      if (!usage.ok) return errors.quotaExceeded(usage.usagePercent);
    }

    return renderQr(auth, parsed.data);
  },
  { x402: true, allowAnonymous: true },
);
