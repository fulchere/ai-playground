import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, readSessionValue } from "@/lib/auth/session-cookie";
import {
  isMarkdownEligiblePath,
  prefersMarkdown,
} from "@/lib/markdown/accept";
import {
  MARKDOWN_INTERNAL_HEADER,
  MARKDOWN_INTERNAL_VALUE,
  MARKDOWN_PATH_HEADER,
} from "@/lib/markdown/origin";
import { HOMEPAGE_LINK_HEADER } from "@/lib/discovery/link-headers";
import { safeInternalPath } from "@/lib/auth/safe-internal-path";
import {
  VISITOR_COOKIE,
  isAiCrawlerUserAgent,
  parseVisitorId,
  visitorCookieOptions,
} from "@/lib/analytics/visits";
import { logAiCrawlerVisit } from "@/lib/analytics/ai-crawlers";

function withVaryAccept(response: NextResponse): NextResponse {
  const existing = response.headers.get("Vary");
  if (!existing) {
    response.headers.set("Vary", "Accept");
  } else if (
    !existing
      .split(",")
      .some((p) => p.trim().toLowerCase() === "accept")
  ) {
    response.headers.append("Vary", "Accept");
  }
  return response;
}

function withHomepageLink(
  response: NextResponse,
  pathname: string,
): NextResponse {
  if (pathname === "/") {
    response.headers.append("Link", HOMEPAGE_LINK_HEADER);
  }
  return response;
}

function withVisitorCookie(
  request: NextRequest,
  response: NextResponse,
): NextResponse {
  if (parseVisitorId(request.cookies.get(VISITOR_COOKIE)?.value)) {
    return response;
  }
  response.cookies.set(
    VISITOR_COOKIE,
    crypto.randomUUID(),
    visitorCookieOptions(),
  );
  return response;
}

function shouldRewriteToMarkdown(request: NextRequest): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (request.headers.get("x-forgekit-markdown-skip") === "1") return false;
  if (!prefersMarkdown(request.headers.get("accept"))) return false;
  return isMarkdownEligiblePath(request.nextUrl.pathname);
}

function needsSessionCheck(pathname: string): boolean {
  return (
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/signup") ||
    pathname.startsWith("/auth")
  );
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    const response = NextResponse.next({ request });
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type, X-Api-Key, Idempotency-Key, PAYMENT-SIGNATURE, PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT",
    );
    return response;
  }

  const pathname = request.nextUrl.pathname;

  if (
    (request.method === "GET" || request.method === "HEAD") &&
    isAiCrawlerUserAgent(request.headers.get("user-agent"))
  ) {
    logAiCrawlerVisit(request, pathname);
  }

  if (shouldRewriteToMarkdown(request)) {
    const pathWithSearch = pathname + request.nextUrl.search;
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = "/api/internal/markdown";
    rewriteUrl.search = "";
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(MARKDOWN_INTERNAL_HEADER, MARKDOWN_INTERNAL_VALUE);
    requestHeaders.set(MARKDOWN_PATH_HEADER, pathWithSearch);
    const rewriteResponse = NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
    return withHomepageLink(withVaryAccept(rewriteResponse), pathname);
  }

  if (!needsSessionCheck(pathname)) {
    return withVisitorCookie(
      request,
      withHomepageLink(
        withVaryAccept(NextResponse.next({ request })),
        pathname,
      ),
    );
  }

  // Stateless HMAC session cookie only. Admin authorization is enforced
  // server-side by requireSessionAdmin() in API route handlers.
  const session = readSessionValue(request.cookies.get(SESSION_COOKIE)?.value);

  const isProtected = pathname.startsWith("/dashboard");

  if (isProtected && !session) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  const isLoginPage = pathname === "/login";
  const isSignupPage = pathname === "/signup";

  if (session && (isLoginPage || isSignupPage)) {
    const destination = isLoginPage
      ? safeInternalPath(request.nextUrl.searchParams.get("next"))
      : "/dashboard";

    const redirectResponse = NextResponse.redirect(
      new URL(destination, request.url),
    );
    return withVisitorCookie(
      request,
      withHomepageLink(withVaryAccept(redirectResponse), pathname),
    );
  }

  return withVisitorCookie(
    request,
    withHomepageLink(withVaryAccept(NextResponse.next({ request })), pathname),
  );
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
