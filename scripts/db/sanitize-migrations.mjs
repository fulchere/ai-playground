#!/usr/bin/env node
/**
 * Generate db/migrations/ from supabase/migrations/ for plain Postgres.
 *
 * The Studio runs raw Postgres 18 with a single owner connection. There is
 * no Supabase auth schema, no anon/authenticated/service_role roles, and no
 * PostgREST — so the originals must be sanitized, not just replayed:
 *
 *  - RLS enablement, policies, and role grants/revokes are dropped.
 *    The browser never touches the DB; the app connects as the owner.
 *  - FKs to auth.users are repointed to the local public.users table
 *    (created by db/migrations/20250825000000_users.sql).
 *  - handle_new_user() + its auth.users trigger are dropped; the auth
 *    callback creates users/profiles explicitly.
 *  - protect_is_admin_column() / protect_billing_columns() triggers are
 *    dropped (they use auth.uid() / Supabase role names). Billing and
 *    is_admin mutations now happen only in server code.
 *  - SECURITY DEFINER is kept: functions are owned by the app role, so
 *    definer == invoker here; the bodies are unchanged.
 *
 * Usage: node scripts/db/sanitize-migrations.mjs
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const SRC = join(ROOT, "supabase", "migrations");
const OUT = join(ROOT, "db", "migrations");

const DROP_FUNCTIONS = ["handle_new_user", "protect_is_admin_column", "protect_billing_columns"];
const DROP_TRIGGERS = ["on_auth_user_created", "protect_profiles_is_admin", "protect_billing_columns"];

/** Remove a `create [or replace] function public.<name>(...) ... $$;` block. */
function dropFunctionBlocks(sql, name) {
  const re = new RegExp(
    `create or replace function\\s+public\\.${name}\\s*\\([\\s\\S]*?\\$\\$;\\s*`, "i");
  return sql.replace(re, "");
}

/** Remove `create trigger <name> ... ;` (single statement, may span lines). */
function dropTriggerBlocks(sql, name) {
  const re = new RegExp(
    `create trigger\\s+${name}\\s+[\\s\\S]*?;\\s*`, "i");
  return sql.replace(re, "");
}

function sanitize(file, sql) {
  let out = sql;

  // Drop Supabase-only function bodies first (they contain the auth.uid()
  // and role checks that must not survive).
  for (const fn of DROP_FUNCTIONS) out = dropFunctionBlocks(out, fn);
  for (const tr of DROP_TRIGGERS) out = dropTriggerBlocks(out, tr);

  // Drop policy statements (create/drop policy ... ;), enable RLS, and any
  // grant/revoke mentioning Supabase roles. Split on semicolons carefully:
  // function bodies use $$ ... $$, so split only outside dollar quotes.
  const parts = splitOutsideDollarQuotes(out);
  const kept = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    // Statements may be preceded by -- comment lines; classify on the
    // first non-comment line.
    const head = trimmed
      .split("\n")
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")
      .trim();
    if (/^alter table\b.*\benable row level security\b/is.test(head)) continue;
    if (/^(create|drop) policy\b/i.test(head)) continue;
    if (/^(grant|revoke)\b/i.test(head) && /\b(anon|authenticated|service_role)\b/i.test(part)) continue;
    if (/^revoke execute on function public\.(handle_new_user|protect_is_admin_column|protect_billing_columns)\b/i.test(head)) continue;
    kept.push(part);
  }
  out = kept.join("\n");

  // Repoint identity FKs at the local users table.
  out = out.replace(/references\s+auth\.users\s*\(/gi, "references public.users (");

  // Header noting provenance.
  const banner = `-- Sanitized for Studio Postgres by scripts/db/sanitize-migrations.mjs\n-- Source: supabase/migrations/${file} (Supabase original kept for provenance).\n`;
  return banner + out;
}

function splitOutsideDollarQuotes(sql) {
  const parts = [];
  let buf = "";
  let inDollar = false;
  let lineStart = true;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    // Skip full-line -- comments (they may contain ';') outside dollar quotes.
    if (lineStart && !inDollar && ch === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      lineStart = true;
      continue;
    }
    if (ch === "$" && sql[i + 1] === "$") {
      inDollar = !inDollar;
      buf += "$$";
      i++;
      lineStart = false;
      continue;
    }
    if (ch === ";" && !inDollar) {
      parts.push(buf + ";");
      buf = "";
      lineStart = true;
      continue;
    }
    buf += ch;
    lineStart = ch === "\n";
  }
  if (buf.trim()) parts.push(buf);
  return parts;
}

// Preserve hand-authored files in db/migrations/ (e.g. 20250825000000_users.sql);
// only the sanitized supabase/migrations/*.sql outputs are overwritten.
mkdirSync(OUT, { recursive: true });

const files = readdirSync(SRC).filter((f) => f.endsWith(".sql")).sort();
for (const file of files) {
  const sanitized = sanitize(file, readFileSync(join(SRC, file), "utf8"));
  writeFileSync(join(OUT, file), sanitized);
  console.log(`sanitized ${file}`);
}
console.log(`wrote ${files.length} files to db/migrations/`);
