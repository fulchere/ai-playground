import "server-only";

import { getSql } from "@/lib/db";
import type { DbClient } from "@/lib/db/client";

/** Find or create the local user for a GitHub login, and ensure a profile. */
export async function upsertGitHubUser(opts: {
  service: DbClient;
  githubId: string;
  githubUsername: string | null;
  email: string | null;
  emailVerified: boolean;
}): Promise<string> {
  const sql = getSql();
  let rows = await sql<{ id: string }[]>`
    select id from users where github_id = ${opts.githubId} limit 1
  `;
  let userId = rows[0]?.id;

  if (!userId && opts.email) {
    rows = await sql<{ id: string }[]>`
      select id from users where lower(email) = lower(${opts.email}) limit 1
    `;
    userId = rows[0]?.id;
  }

  if (userId) {
    await sql`
      update users
      set github_id = ${opts.githubId},
          github_username = ${opts.githubUsername},
          email = coalesce(${opts.email}, email),
          email_verified = ${opts.emailVerified} or email_verified,
          signup_provider = 'github',
          updated_at = now()
      where id = ${userId}
    `;
  } else {
    const inserted = await sql<{ id: string }[]>`
      insert into users (email, github_id, github_username, signup_provider, email_verified)
      values (${opts.email}, ${opts.githubId}, ${opts.githubUsername}, 'github', ${opts.emailVerified})
      returning id
    `;
    userId = inserted[0]!.id;
  }

  await ensureProfile(opts.service, userId, opts.email);
  return userId;
}

/** Find or create the local user for a magic-link login. */
export async function upsertEmailUser(opts: {
  service: DbClient;
  email: string;
}): Promise<string> {
  const sql = getSql();
  const rows = await sql<{ id: string }[]>`
    select id from users where lower(email) = lower(${opts.email}) limit 1
  `;
  let userId = rows[0]?.id;
  if (!userId) {
    const inserted = await sql<{ id: string }[]>`
      insert into users (email, signup_provider, email_verified)
      values (${opts.email}, 'email', true)
      returning id
    `;
    userId = inserted[0]!.id;
  } else {
    await sql`
      update users set email_verified = true, updated_at = now() where id = ${userId}
    `;
  }
  await ensureProfile(opts.service, userId, opts.email);
  return userId;
}

async function ensureProfile(
  service: DbClient,
  userId: string,
  email: string | null,
): Promise<void> {
  const { data } = await service
    .from("profiles")
    .select("id")
    .eq("id", userId)
    .maybeSingle();
  if (data) return;
  await service.from("profiles").insert({
    id: userId,
    email: email ?? null,
    included_credits: 0,
    trust_status: "pending",
  });
}
