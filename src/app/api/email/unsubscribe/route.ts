import { NextResponse } from "next/server";
import {
  recordMarketingOptOut,
  verifyUnsubscribeToken,
} from "@/lib/email/unsubscribe";

function confirmationHtml(message: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Unsubscribed</title></head>
<body style="font-family:sans-serif;max-width:480px;margin:48px auto;padding:0 16px;">
  <h1 style="font-size:1.25rem;">${message}</h1>
  <p style="color:#b8967a;">You will no longer receive marketing emails from ForgeKit. Transactional emails (billing, security) may still be sent.</p>
</body>
</html>`;
}

async function handleOptOut(
  userId: string,
  source: "unsubscribe_link" | "one_click_post",
): Promise<NextResponse> {
  await recordMarketingOptOut(userId, source);
  return new NextResponse(
    confirmationHtml("You have been unsubscribed."),
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return new NextResponse("Missing token", { status: 400 });
  }

  const userId = verifyUnsubscribeToken(token);
  if (!userId) {
    return new NextResponse("Invalid or expired link", { status: 400 });
  }

  return handleOptOut(userId, "unsubscribe_link");
}

export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token");
  if (!token) {
    return new NextResponse("Missing token", { status: 400 });
  }

  const userId = verifyUnsubscribeToken(token);
  if (!userId) {
    return new NextResponse("Invalid or expired link", { status: 400 });
  }

  return handleOptOut(userId, "one_click_post");
}
