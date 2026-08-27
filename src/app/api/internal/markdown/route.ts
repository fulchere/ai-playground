import { NextResponse, type NextRequest } from "next/server";
import {
  htmlToAgentMarkdown,
  isConvertibleHtml,
  MAX_HTML_BYTES,
} from "@/lib/markdown/html-to-markdown";
import {
  MARKDOWN_INTERNAL_HEADER,
  MARKDOWN_INTERNAL_VALUE,
  MARKDOWN_PATH_HEADER,
  markdownOriginBase,
} from "@/lib/markdown/origin";
import { isMarkdownEligiblePath } from "@/lib/markdown/accept";

const DROP_HEADERS = new Set([
  "content-encoding",
  "content-range",
  "transfer-encoding",
  "etag",
  "last-modified",
  "content-length",
  "content-type",
]);

function mergeVary(existing: string | null): string {
  if (!existing) return "Accept";
  const parts = existing.split(",").map((p) => p.trim());
  if (!parts.some((p) => p.toLowerCase() === "accept")) {
    parts.push("Accept");
  }
  return parts.join(", ");
}

function unauthorized(): NextResponse {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

export async function GET(request: NextRequest) {
  if (
    request.headers.get(MARKDOWN_INTERNAL_HEADER) !== MARKDOWN_INTERNAL_VALUE
  ) {
    return unauthorized();
  }

  const rawPath = request.headers.get(MARKDOWN_PATH_HEADER);
  if (!rawPath || !rawPath.startsWith("/") || rawPath.startsWith("//")) {
    return NextResponse.json({ error: "Bad path" }, { status: 400 });
  }

  let pathname: string;
  let search = "";
  try {
    const parsed = new URL(rawPath, "http://localhost");
    pathname = parsed.pathname;
    search = parsed.search;
  } catch {
    return NextResponse.json({ error: "Bad path" }, { status: 400 });
  }

  if (!isMarkdownEligiblePath(pathname)) {
    return NextResponse.json({ error: "Not eligible" }, { status: 400 });
  }

  const origin = markdownOriginBase(request.headers.get("host"));
  const target = new URL(`${pathname}${search}`, origin);

  const forwardHeaders = new Headers();
  const cookie = request.headers.get("cookie");
  if (cookie) forwardHeaders.set("cookie", cookie);
  forwardHeaders.set("accept", "text/html");
  forwardHeaders.set("user-agent", "ForgeKit-MarkdownConverter/1.0");
  // Prevent nested conversion if proxy somehow sees this fetch
  forwardHeaders.set("x-forgekit-markdown-skip", "1");

  // Bypass Vercel Deployment Protection on same-origin HTML fetch (isitagentready L3+)
  const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET?.trim();
  if (bypassSecret) {
    forwardHeaders.set("x-vercel-protection-bypass", bypassSecret);
  }

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: "GET",
      headers: forwardHeaders,
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { error: "Upstream fetch failed" },
      { status: 502 },
    );
  }

  // Pass through redirects / non-200 without conversion
  if (upstream.status !== 200) {
    const passthrough = new NextResponse(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
    });
    upstream.headers.forEach((value, key) => {
      if (!DROP_HEADERS.has(key.toLowerCase())) {
        passthrough.headers.set(key, value);
      }
    });
    passthrough.headers.set("Vary", mergeVary(upstream.headers.get("vary")));
    return passthrough;
  }

  const contentType = upstream.headers.get("content-type");
  const buf = Buffer.from(await upstream.arrayBuffer());

  if (!isConvertibleHtml(contentType, buf.byteLength)) {
    const passthrough = new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType ?? "application/octet-stream",
        Vary: mergeVary(upstream.headers.get("vary")),
      },
    });
    return passthrough;
  }

  if (buf.byteLength > MAX_HTML_BYTES) {
    return new NextResponse(buf, {
      status: 200,
      headers: {
        "Content-Type": contentType ?? "text/html; charset=utf-8",
        Vary: mergeVary(upstream.headers.get("vary")),
      },
    });
  }

  const html = buf.toString("utf8");
  const { markdown, markdownTokens, originalTokens } =
    htmlToAgentMarkdown(html);

  const headers = new Headers();
  headers.set("Content-Type", "text/markdown; charset=utf-8");
  headers.set("Vary", mergeVary(upstream.headers.get("vary")));
  headers.set("x-markdown-tokens", String(markdownTokens));
  headers.set("x-original-tokens", String(originalTokens));

  // Preserve cache-related and security headers from origin when present
  for (const key of [
    "cache-control",
    "strict-transport-security",
    "content-security-policy",
    "x-frame-options",
    "x-content-type-options",
  ]) {
    const value = upstream.headers.get(key);
    if (value) headers.set(key, value);
  }

  return new NextResponse(markdown, { status: 200, headers });
}
