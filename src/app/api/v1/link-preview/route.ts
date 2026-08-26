import * as cheerio from "cheerio";
import { withApiAuth } from "@/lib/api/middleware";
import { errors } from "@/lib/api/errors";
import { recordUsage } from "@/lib/api/usage";
import { linkPreviewSchema } from "@/lib/schemas/api";
import { assertSafeUrl } from "@/lib/ssrf";

export const POST = withApiAuth("linkPreview", async ({ auth, request }) => {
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

  const usage = await recordUsage(
    auth,
    "linkPreview",
    1,
    request.headers.get("idempotency-key") ?? undefined,
  );
  if (!usage.ok) return errors.quotaExceeded();

  const result = await fetchLinkPreview(parsed.data.url);
  return Response.json(result);
});

export const GET = withApiAuth("linkPreview", async ({ auth, request }) => {
  const url = new URL(request.url).searchParams.get("url");
  if (!url) return errors.badRequest("url query param required");

  const parsed = linkPreviewSchema.safeParse({ url });
  if (!parsed.success) return errors.badRequest(parsed.error.message);

  try {
    assertSafeUrl(parsed.data.url);
  } catch (e) {
    return errors.badRequest(e instanceof Error ? e.message : "Invalid URL");
  }

  const usage = await recordUsage(auth, "linkPreview", 1);
  if (!usage.ok) return errors.quotaExceeded();

  const result = await fetchLinkPreview(parsed.data.url);
  return Response.json(result);
});

async function fetchLinkPreview(targetUrl: string) {
  const res = await fetch(targetUrl, {
    headers: { "User-Agent": "ForgeKit-LinkPreview/1.0" },
    signal: AbortSignal.timeout(10_000),
  });

  const html = await res.text();
  const $ = cheerio.load(html);

  const getMeta = (prop: string) =>
    $(`meta[property="${prop}"]`).attr("content") ??
    $(`meta[name="${prop}"]`).attr("content");

  return {
    url: targetUrl,
    title: getMeta("og:title") ?? $("title").text() ?? null,
    description:
      getMeta("og:description") ?? getMeta("description") ?? null,
    image: getMeta("og:image") ?? null,
    favicon: resolveFavicon($, targetUrl),
    siteName: getMeta("og:site_name") ?? null,
  };
}

function resolveFavicon($: cheerio.CheerioAPI, base: string): string | null {
  const href =
    $('link[rel="icon"]').attr("href") ??
    $('link[rel="shortcut icon"]').attr("href");
  if (!href) return null;
  try {
    return new URL(href, base).href;
  } catch {
    return href;
  }
}
