import { isDatabaseConfigured } from "@/lib/db";
import { createDbClient } from "@/lib/db/client";

/**
 * Server-side data access against the Studio Postgres. The former
 * Supabase service-role client is gone: the app connects as the single
 * Postgres owner on loopback, and the browser never talks to the DB.
 */
export function createServiceClient() {
  return createDbClient();
}

export function isDbConfigured(): boolean {
  return isDatabaseConfigured();
}
