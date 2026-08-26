/**
 * Send a test email via Resend.
 *
 * Usage:
 *   RESEND_API_KEY=re_xxx EMAIL_TO=you@example.com node scripts/test-resend.mjs
 *
 * Before domain verification, use Resend's sandbox from address:
 *   EMAIL_FROM="ForgeKit <onboarding@resend.dev>"
 */
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY?.trim();
const to = process.env.EMAIL_TO?.trim();
const from =
  process.env.EMAIL_FROM?.trim() ?? "ForgeKit <hello@useforgekit.dev>";

if (!apiKey) {
  console.error("Missing RESEND_API_KEY");
  process.exit(1);
}
if (!to) {
  console.error("Missing EMAIL_TO (recipient address for test send)");
  process.exit(1);
}

const resend = new Resend(apiKey);
const result = await resend.emails.send({
  from,
  to,
  subject: "ForgeKit — Resend test",
  html: `<p>If you received this, Resend is configured for <strong>useforgekit.dev</strong>.</p>`,
});

if (result.error) {
  console.error("Send failed:", result.error);
  process.exit(1);
}

console.log("Sent:", result.data);
