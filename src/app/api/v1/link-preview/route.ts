import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { extractLinkPreview } from "@/lib/link-preview/extract";
import { linkPreviewSchema } from "@/lib/schemas/api";
import { assertSafeUrl } from "@/lib/ssrf";
import { X402_PRICES } from "@/lib/x402/prices";
import { withPaidRoute } from "@/lib/x402/with-paid-route";

async function fetchLinkPreview(targetUrl: string) {
  const res = await fetch(targetUrl, {
    headers: {
      "User-Agent": "ForgeKit-LinkPreview/1.0",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(10_000),
  });

  const html = await res.text();
  return extractLinkPreview(targetUrl, html);
}

export const POST = withPaidRoute(
  "linkPreview",
  async ({ auth, request, x402Paid }) => {
    const body = await request.json();
    const parsed = linkPreviewSchema.safeParse(body);
    if (!parsed.success) {
      return errors.badRequest(parsed.error.message);
    }

    try {
      assertSafeUrl(parsed.data.url);
    } catch (e) {
      return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
    }

    if (!x402Paid) {
      const usage = await recordUsage(
        auth,
        "linkPreview",
        1,
        request.headers.get("idempotency-key") ?? undefined,
      );
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const result = await fetchLinkPreview(parsed.data.url);
    return Response.json(result);
  },
  {
    price: X402_PRICES.linkPreview,
    description: "ForgeKit link preview metadata",
    mimeType: "application/json",
  },
);

export const GET = withPaidRoute(
  "linkPreview",
  async ({ auth, request, x402Paid }) => {
    const url = new URL(request.url).searchParams.get("url");
    if (!url) return errors.badRequest("url query param required");

    const parsed = linkPreviewSchema.safeParse({ url });
    if (!parsed.success) return errors.badRequest(parsed.error.message);

    try {
      assertSafeUrl(parsed.data.url);
    } catch (e) {
      return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
    }

    if (!x402Paid) {
      const usage = await recordUsage(auth, "linkPreview", 1);
      if (!usage.ok) return errors.usageDenied(usage);
    }

    const result = await fetchLinkPreview(parsed.data.url);
    return Response.json(result);
  },
  {
    price: X402_PRICES.linkPreview,
    description: "ForgeKit link preview metadata",
    mimeType: "application/json",
  },
  "GET",
);
