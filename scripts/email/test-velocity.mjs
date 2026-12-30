/**
 * Preview expansion velocity email candidates and templates.
 *
 * Usage:
 *   node scripts/email/test-velocity.mjs
 *   node scripts/email/test-velocity.mjs --send=you@example.com
 */
import { writeFileSync } from "fs";
import { resolve } from "path";
import { loadEnvLocal, getSql } from "../pg.mjs";

loadEnvLocal();

const sendTo = process.argv.find((a) => a.startsWith("--send="))?.split("=")[1];

const sql = getSql();
let candidates;
try {
  candidates = await sql`select * from growth_velocity_candidates(${10})`;
} catch (err) {
  console.error("RPC error:", err.message);
  console.error("Apply db/migrations/20260831000001_growth_velocity_candidates.sql first");
  process.exit(1);
} finally {
  await sql.end();
}

console.log(JSON.stringify({ count: candidates?.length ?? 0, candidates }, null, 2));

if (sendTo && candidates?.[0]) {
  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);
  const c = candidates[0];
  const wow =
    c.wow_pct != null && c.wow_pct > 0 ? ` (+${c.wow_pct}% WoW)` : "";
  const html = `<p>You made <strong>${c.this_week_calls}</strong> API calls this week${wow}.</p>`;
  const result = await resend.emails.send({
    from: process.env.EMAIL_FROM ?? "ForgeKit <hello@useforgekit.dev>",
    to: sendTo,
    subject: `Velocity preview: ${c.this_week_calls} calls`,
    html,
  });
  console.log("Send result:", result);
}

const previewPath = resolve("/tmp", "velocity-preview.json");
writeFileSync(previewPath, JSON.stringify(candidates ?? [], null, 2));
console.log("Wrote", previewPath);
