import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getSupabaseAnonKey, getSupabaseUrl, isSupabaseConfigured } from "@/lib/supabase/env";
import { fetchIsAdmin, isAdminRoute } from "@/lib/auth/admin";
import {
  isMarkdownEligiblePath,
  prefersMarkdown,
} from "@/lib/markdown/accept";
import {
  MARKDOWN_INTERNAL_HEADER,
  MARKDOWN_INTERNAL_VALUE,
  MARKDOWN_PATH_HEADER,
} from "@/lib/markdown/origin";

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

function shouldRewriteToMarkdown(request: NextRequest): boolean {
  if (request.method !== "GET" && request.method !== "HEAD") return false;
  if (request.headers.get("x-forgekit-markdown-skip") === "1") return false;
  if (!prefersMarkdown(request.headers.get("accept"))) return false;
  return isMarkdownEligiblePath(request.nextUrl.pathname);
}

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/")) {
    const response = NextResponse.next({ request });
    response.headers.set("Access-Control-Allow-Origin", "*");
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Authorization, Content-Type, X-Api-Key, Idempotency-Key, PAYMENT-SIGNATURE",
    );
    return response;
  }

  if (shouldRewriteToMarkdown(request)) {
    const pathWithSearch =
      request.nextUrl.pathname + request.nextUrl.search;
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = "/api/internal/markdown";
    rewriteUrl.search = "";
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(MARKDOWN_INTERNAL_HEADER, MARKDOWN_INTERNAL_VALUE);
    requestHeaders.set(MARKDOWN_PATH_HEADER, pathWithSearch);
    return NextResponse.rewrite(rewriteUrl, {
      request: { headers: requestHeaders },
    });
  }

  if (!isSupabaseConfigured()) {
    return withVaryAccept(NextResponse.next({ request }));
  }

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isProtected = pathname.startsWith("/dashboard");

  if (isProtected && !user) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }

  if (user && isAdminRoute(pathname)) {
    const isAdmin = await fetchIsAdmin(supabase, user.id);
    if (!isAdmin) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  return withVaryAccept(supabaseResponse);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
