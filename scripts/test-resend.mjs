/**
 * Send a test email via Resend.
 *
 * Usage:
 *   EMAIL_TO=you@example.com npm run email:test
 *
 * Loads .env.local automatically. Before domain verification:
 *   EMAIL_FROM="ForgeKit <onboarding@resend.dev>" npm run email:test
 */
import { existsSync, readFileSync } from "fs";
import { resolve } from "path";
import { Resend } from "resend";

function loadEnvLocal() {
  const path = resolve(process.cwd(), ".env.local");
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = val;
  }
}

loadEnvLocal();

const apiKey = process.env.RESEND_API_KEY?.trim();
const to = process.env.EMAIL_TO?.trim();
const from =
  process.env.EMAIL_FROM?.trim() ?? "ForgeKit <hello@useforgekit.dev>";

if (!apiKey) {
  console.error("Missing RESEND_API_KEY (set in .env.local or shell env)");
  process.exit(1);
}
if (!to) {
  console.error("Missing EMAIL_TO (recipient), e.g.: EMAIL_TO=you@gmail.com npm run email:test");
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
