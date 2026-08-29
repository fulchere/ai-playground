import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { renderOgImage } from "@/lib/og-image";
import { ogSchema } from "@/lib/schemas/api";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

export const POST = withPaidRoute(
  "og",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = ogSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "og",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const { title, description, template } = parsed.data;
    return renderOgImage({
      title,
      description,
      template,
      watermark: auth.watermark,
    });
  },
  {
    price: X402_PRICES.og,
    description: "ForgeKit OG image generation",
    mimeType: "image/png",
  },
);

export const GET = withPaidRoute(
  "og",
  async ({ auth, request, x402Paid }) => {
    const url = new URL(request.url);
    const title = url.searchParams.get("title") ?? "ForgeKit";
    const description = url.searchParams.get("description") ?? undefined;
    const template = (url.searchParams.get("template") ?? "default") as
      | "default"
      | "gradient"
      | "minimal";

    const parsed = ogSchema.safeParse({ title, description, template });
    if (!parsed.success) return errors.badRequest(parsed.error.message);

    if (!x402Paid) {
      const usage = await recordUsage(auth, "og", 1);
      if (!usage.ok) return errors.usageDenied(usage);
    }

    return renderOgImage({
      title,
      description,
      template,
      watermark: auth.watermark,
    });
  },
  {
    price: X402_PRICES.og,
    description: "ForgeKit OG image generation",
    mimeType: "image/png",
  },
  "GET",
);
