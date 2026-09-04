import { NextResponse } from "next/server";
import { WWW_AUTHENTICATE_RESOURCE_METADATA } from "@/lib/discovery/auth-md";

export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code?: string;
  retryAfter?: number;
};

export function problemResponse(
  problem: ProblemDetails,
  headers?: HeadersInit,
): NextResponse {
  const h = new Headers(headers);
  h.set("Content-Type", "application/problem+json");
  if (problem.retryAfter) {
    h.set("Retry-After", String(problem.retryAfter));
  }
  return NextResponse.json(problem, { status: problem.status, headers: h });
}

export const errors = {
  unauthorized: (detail = "Invalid or missing API key") =>
    problemResponse(
      {
        type: "https://useforgekit.dev/errors/unauthorized",
        title: "Unauthorized",
        status: 401,
        detail,
        code: "UNAUTHORIZED",
      },
      { "WWW-Authenticate": WWW_AUTHENTICATE_RESOURCE_METADATA },
    ),
  forbidden: (detail: string) =>
    problemResponse({
      type: "https://useforgekit.dev/errors/forbidden",
      title: "Forbidden",
      status: 403,
      detail,
      code: "FORBIDDEN",
    }),
  badRequest: (detail: string) =>
    problemResponse({
      type: "https://useforgekit.dev/errors/bad-request",
      title: "Bad Request",
      status: 400,
      detail,
      code: "BAD_REQUEST",
    }),
  rateLimited: (retryAfter: number) =>
    problemResponse(
      {
        type: "https://useforgekit.dev/errors/rate-limited",
        title: "Rate Limit Exceeded",
        status: 429,
        detail: "Too many requests. Retry after the Retry-After header.",
        code: "RATE_LIMITED",
        retryAfter,
      },
      { "Retry-After": String(retryAfter) },
    ),
  quotaExceeded: (usagePercent = 100) =>
    problemResponse({
      type: "https://useforgekit.dev/errors/quota-exceeded",
      title: "Quota Exceeded",
      status: 429,
      detail: "Insufficient credits. Buy a credit pack at useforgekit.dev/dashboard.",
      code: "QUOTA_EXCEEDED",
      instance: JSON.stringify({
        creditsRemaining: 0,
        upgradeUrl: "/dashboard#billing",
      }),
    }),
  accountBlocked: () =>
    problemResponse({
      type: "https://useforgekit.dev/errors/account-blocked",
      title: "Account Under Review",
      status: 403,
      detail:
        "Your account is under review. Contact support or use x402 pay-per-call while we verify your signup.",
      code: "ACCOUNT_BLOCKED",
      instance: JSON.stringify({ dashboardUrl: "/dashboard" }),
    }),
  usageDenied: (usage: { error?: string; usagePercent?: number }) => {
    if (usage.error === "ACCOUNT_BLOCKED") return errors.accountBlocked();
    return errors.quotaExceeded(usage.usagePercent ?? 100);
  },
  notFound: (detail: string) =>
    problemResponse({
      type: "https://useforgekit.dev/errors/not-found",
      title: "Not Found",
      status: 404,
      detail,
      code: "NOT_FOUND",
    }),
  gone: (detail: string) =>
    problemResponse({
      type: "https://useforgekit.dev/errors/gone",
      title: "Gone",
      status: 410,
      detail,
      code: "GONE",
    }),
  paymentRequired: (detail: string) =>
    problemResponse({
      type: "https://useforgekit.dev/errors/payment-required",
      title: "Payment Required",
      status: 402,
      detail,
      code: "PAYMENT_REQUIRED",
    }),
  internal: (detail = "An unexpected error occurred") =>
    problemResponse({
      type: "https://useforgekit.dev/errors/internal",
      title: "Internal Server Error",
      status: 500,
      detail,
      code: "INTERNAL_ERROR",
    }),
};
