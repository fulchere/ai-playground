import { createHmac, timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import {
  createServiceClient,
  isSupabaseServiceConfigured,
} from "@/lib/supabase/service";

type ResendWebhookEvent = {
  type: string;
  data?: {
    email_id?: string;
    from?: string;
    to?: string[];
    subject?: string;
    bounce?: { message?: string };
  };
  created_at?: string;
};

function verifySvixSignature(
  payload: string,
  headers: Headers,
  secret: string,
): boolean {
  const svixId = headers.get("svix-id");
  const svixTimestamp = headers.get("svix-timestamp");
  const svixSignature = headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) return false;

  const ts = Number.parseInt(svixTimestamp, 10);
  if (Number.isNaN(ts) || Math.abs(Date.now() / 1000 - ts) > 300) {
    return false;
  }

  const secretBytes = Buffer.from(
    secret.startsWith("whsec_") ? secret.slice(6) : secret,
    "base64",
  );
  const signedContent = `${svixId}.${svixTimestamp}.${payload}`;
  const expected = createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest("base64");

  for (const part of svixSignature.split(" ")) {
    const [, value] = part.split(",");
    if (!value) continue;
    const a = Buffer.from(value);
    const b = Buffer.from(expected);
    if (a.length === b.length && timingSafeEqual(a, b)) return true;
  }
  return false;
}

export async function POST(request: Request) {
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  const rawBody = await request.text();

  if (secret && !verifySvixSignature(rawBody, request.headers, secret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  let event: ResendWebhookEvent;
  try {
    event = JSON.parse(rawBody) as ResendWebhookEvent;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const suppressTypes = new Set([
    "email.bounced",
    "email.complained",
  ]);

  if (!suppressTypes.has(event.type)) {
    return NextResponse.json({ ok: true, ignored: event.type });
  }

  if (!isSupabaseServiceConfigured()) {
    return NextResponse.json({ ok: true, skipped: "no_db" });
  }

  const emails = event.data?.to ?? [];
  if (emails.length === 0) {
    return NextResponse.json({ ok: true, skipped: "no_recipient" });
  }

  const reason = event.type === "email.complained" ? "complaint" : "bounce";
  const supabase = createServiceClient();

  for (const email of emails) {
    await supabase.from("email_suppressions").upsert(
      {
        email,
        reason,
        suppressed_at: new Date().toISOString(),
        resend_event_id: event.data?.email_id ?? null,
        metadata: { type: event.type, subject: event.data?.subject },
      },
      { onConflict: "email" },
    );
  }

  return NextResponse.json({ ok: true, suppressed: emails.length });
}
