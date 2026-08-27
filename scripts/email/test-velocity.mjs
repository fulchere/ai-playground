/**
 * Preview expansion velocity email candidates and templates.
 *
 * Usage:
 *   node scripts/email/test-velocity.mjs
 *   node scripts/email/test-velocity.mjs --send=you@example.com
 */
import { existsSync, readFileSync, writeFileSync } from "fs";
import { resolve } from "path";
import { createClient } from "@supabase/supabase-js";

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

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
const sendTo = process.argv.find((a) => a.startsWith("--send="))?.split("=")[1];

if (!url || !key) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key);

const { data: candidates, error } = await supabase.rpc(
  "growth_velocity_candidates",
  { p_limit: 10 },
);

if (error) {
  console.error("RPC error:", error.message);
  console.error("Apply migration 20260831000001_growth_velocity_candidates.sql first");
  process.exit(1);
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
