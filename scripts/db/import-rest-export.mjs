#!/usr/bin/env node
/**
 * Import a PostgREST export (JSON files, one per table, as produced by the
 * Supabase export step) into DATABASE_URL. Run on the laptop via the Studio
 * pg tunnel: DATABASE_URL=postgres://fulcherollie@127.0.0.1:15432/ai_playground
 *
 * Order matters: users first (auth export), then FK-dependent tables.
 * Assumes the target database already has db/migrations applied and is
 * empty. Resets identity sequences afterwards.
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import postgres from "postgres";

const EXPORT_DIR = process.env.EXPORT_DIR ?? "/tmp/supabase-export";
const url = process.env.DATABASE_URL?.trim();
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const ORDER = [
  "profiles", "api_keys", "usage_events", "credit_transactions", "credit_purchases",
  "pages", "page_data_points", "page_links", "competitors", "publish_queue",
  "render_jobs", "shot_assets", "shot_seed_queue", "site_visits", "x402_events",
  "gsc_daily_snapshots", "gsc_url_inspections", "email_sends", "referral_events",
  "signup_trust_checks", "playground_results", "evidence_packs",
  "evidence_subscriptions", "public_stats", "usage_alert_log",
  "email_suppressions", "marketing_opt_out", "email_unsubscribe_tokens",
  "evidence_artifacts", "evidence_custody_events", "evidence_tombstones",
];

const sql = postgres(url, { max: 2 });

async function main() {
  const typeRows = await sql`
    select table_name, column_name, data_type, udt_name, is_identity
    from information_schema.columns where table_schema = 'public'`;
  const colTypes = new Map();
  const identityCols = new Map();
  for (const r of typeRows) {
    if (!colTypes.has(r.table_name)) colTypes.set(r.table_name, new Map());
    colTypes.get(r.table_name).set(r.column_name, r.data_type === "ARRAY" ? r.udt_name : r.data_type);
    if (r.is_identity === "YES") {
      if (!identityCols.has(r.table_name)) identityCols.set(r.table_name, new Set());
      identityCols.get(r.table_name).add(r.column_name);
    }
  }

  await sql.begin(async (tx) => {
    // --- users from auth export ---
    const authPath = join(EXPORT_DIR, "auth_users.json");
    if (existsSync(authPath)) {
      const authUsers = JSON.parse(readFileSync(authPath, "utf8"));
      for (const u of authUsers) {
        const gh = (u.identities ?? []).find((i) => i.provider === "github");
        const data = gh?.identity_data ?? {};
        await tx`
          insert into users (id, email, github_id, github_username, signup_provider,
                             email_verified, created_at, updated_at, last_sign_in_at)
          values (${u.id}, ${u.email ?? null},
                  ${gh ? (data.provider_id ?? data.sub ?? null) : null},
                  ${gh ? (data.user_name ?? data.preferred_username ?? data.login ?? null) : null},
                  ${gh ? "github" : "email"},
                  ${Boolean(u.email_confirmed_at) || Boolean(data.email_verified)},
                  ${u.created_at ?? null}, ${u.updated_at ?? u.created_at ?? null},
                  ${u.last_sign_in_at ?? null})
          on conflict (id) do nothing`;
      }
      console.log(`users: ${authUsers.length}`);
    }

    for (const table of ORDER) {
      const path = join(EXPORT_DIR, `${table}.json`);
      if (!existsSync(path)) { console.log(`${table}: (no export file)`); continue; }
      const rows = JSON.parse(readFileSync(path, "utf8"));
      if (rows.length === 0) { console.log(`${table}: 0`); continue; }
      const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))];
      const types = colTypes.get(table) ?? new Map();
      for (let i = 0; i < rows.length; i += 500) {
        const chunk = rows.slice(i, i + 500);
        const params = [];
        const valueGroups = chunk.map((row) => {
          const placeholders = columns.map((col) => {
            const v = row[col] ?? null;
            if (v === null) return "null";
            if (types.get(col) === "jsonb" || types.get(col) === "json") {
              params.push(JSON.stringify(v));
              return `$${params.length}::jsonb`;
            }
            params.push(v);
            return `$${params.length}`;
          });
          return `(${placeholders.join(", ")})`;
        });
        const hasIdentity = [...(identityCols.get(table) ?? [])].some((c) => columns.includes(c));
        await tx.unsafe(
          `insert into "${table}" (${columns.map((c) => `"${c}"`).join(", ")})` +
            `${hasIdentity ? " overriding system value" : ""} values ${valueGroups.join(", ")} on conflict do nothing`,
          params,
        );
      }
      console.log(`${table}: ${rows.length}`);
    }
  });

  // Identity sequences: advance past imported explicit ids.
  for (const [seq, table] of [
    ["site_visits_id_seq", "site_visits"],
    ["evidence_artifacts_id_seq", "evidence_artifacts"],
    ["evidence_custody_events_id_seq", "evidence_custody_events"],
  ]) {
    const [maxRow] = await sql`select coalesce(max(id), 1) as max_id from ${sql(table)}`;
    await sql`select setval(${seq}, ${Number(maxRow.max_id)}, true)`;
  }
  console.log("sequences reset. Import complete.");
}

main()
  .catch((err) => { console.error(err); process.exit(1); })
  .finally(() => sql.end());
