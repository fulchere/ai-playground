import { getSql } from "@/lib/db";

// Supabase-shaped query layer over the `postgres` client, modeled on
// geo-inform's lib/db/client.ts. The browser never touches Postgres: every
// call goes through the server, so there is no RLS. Call sites keep the
// familiar .from()/.rpc() shape; new code should prefer getSql() directly.

type Sql = ReturnType<typeof getSql>;

type Filter =
  | { kind: "eq" | "neq" | "lt" | "lte" | "gt" | "gte" | "ilike"; column: string; value: unknown }
  | { kind: "in"; column: string; value: unknown[] }
  | { kind: "is_null" | "is_not_null"; column: string; value: null }
  | { kind: "or"; clauses: OrClause[] };

type OrClause = {
  column: string;
  op: "eq" | "neq" | "lt" | "lte" | "gt" | "gte" | "like" | "ilike" | "is";
  value: string | null;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type QueryResult<T = any> = {
  data: T;
  error: { message: string } | null;
  count: number | null;
};

const IDENT = /^[a-z_][a-z0-9_]*$/;

const columnTypes = new Map<string, Map<string, string>>();
const primaryKeys = new Map<string, string[]>();

export function assertIdent(name: string) {
  if (!IDENT.test(name)) {
    throw new Error(`Invalid identifier: ${name}`);
  }
  return name;
}

function quoteIdent(name: string) {
  return `"${assertIdent(name)}"`;
}

async function loadTableMeta(table: string) {
  if (columnTypes.has(table) && primaryKeys.has(table)) return;
  const db = getSql();
  const cols = await db<{ column_name: string; data_type: string; udt_name: string }[]>`
    select column_name, data_type, udt_name
    from information_schema.columns
    where table_schema = 'public' and table_name = ${table}
  `;
  const types = new Map<string, string>();
  for (const col of cols) {
    types.set(col.column_name, col.data_type === "ARRAY" ? col.udt_name : col.data_type);
  }
  columnTypes.set(table, types);

  const pk = await db<{ column_name: string }[]>`
    select kcu.column_name
    from information_schema.table_constraints tc
    join information_schema.key_column_usage kcu
      on tc.constraint_name = kcu.constraint_name
     and tc.table_schema = kcu.table_schema
    where tc.table_schema = 'public'
      and tc.table_name = ${table}
      and tc.constraint_type = 'PRIMARY KEY'
    order by kcu.ordinal_position
  `;
  primaryKeys.set(
    table,
    pk.map((row) => row.column_name),
  );
}

function normalizeValue(value: unknown, type: string | undefined, db: Sql) {
  if (value === undefined) return null;
  if (value === null) return null;
  if (type === "jsonb" || type === "json") {
    return db.json(value as never);
  }
  if (typeof type === "string" && type.startsWith("_") && Array.isArray(value)) {
    return value;
  }
  return value;
}

function reviveRow(row: Record<string, unknown>, types: Map<string, string>) {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const type = types.get(key);
    if (value instanceof Date) {
      out[key] = type === "date" ? value.toISOString().slice(0, 10) : value.toISOString();
      continue;
    }
    if (
      typeof value === "string" &&
      (type === "numeric" ||
        type === "double precision" ||
        type === "real" ||
        type === "integer" ||
        type === "bigint" ||
        type === "smallint")
    ) {
      const n = Number(value);
      out[key] = Number.isFinite(n) ? n : value;
      continue;
    }
    out[key] = value;
  }
  return out;
}

function selectList(columns: string) {
  if (columns.trim() === "*") return "*";
  return columns
    .split(",")
    .map((part) => quoteIdent(part.trim()))
    .join(", ");
}

function parseOrClause(part: string): OrClause {
  // PostgREST form: column.operator.value  (value may itself contain dots)
  const firstDot = part.indexOf(".");
  const secondDot = part.indexOf(".", firstDot + 1);
  if (firstDot < 0 || secondDot < 0) {
    throw new Error(`Invalid .or() clause: ${part}`);
  }
  const column = part.slice(0, firstDot);
  const op = part.slice(firstDot + 1, secondDot) as OrClause["op"];
  const raw = part.slice(secondDot + 1);
  if (!["eq", "neq", "lt", "lte", "gt", "gte", "like", "ilike", "is"].includes(op)) {
    throw new Error(`Unsupported .or() operator: ${op}`);
  }
  const value = op === "is" ? (raw === "null" ? null : raw) : raw;
  return { column, op, value };
}

function orClauseSql(clause: OrClause, params: unknown[]): string {
  const column = quoteIdent(clause.column);
  if (clause.op === "is") {
    if (clause.value === null) return `${column} is null`;
    params.push(clause.value);
    return `${column} = $${params.length}`;
  }
  params.push(clause.value);
  const op =
    clause.op === "eq" ? "=" :
    clause.op === "neq" ? "<>" :
    clause.op === "lt" ? "<" :
    clause.op === "lte" ? "<=" :
    clause.op === "gt" ? ">" :
    clause.op === "gte" ? ">=" :
    clause.op === "like" ? "like" : "ilike";
  return `${column} ${op} $${params.length}`;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
class QueryBuilder implements PromiseLike<QueryResult<any>> {
  private filters: Filter[] = [];
  private columns = "*";
  private head = false;
  private wantCount = false;
  private orders: { column: string; ascending: boolean; nullsFirst?: boolean }[] = [];
  private limitCount: number | null = null;
  private rangeFrom: number | null = null;
  private rangeTo: number | null = null;
  private mode: "select" | "insert" | "upsert" | "update" | "delete" = "select";
  private payload: Record<string, unknown> | Record<string, unknown>[] | null = null;
  private onConflict: string | null = null;
  private returning: string | null = null;
  private singleMode: "many" | "single" | "maybe" = "many";

  constructor(private table: string) {
    assertIdent(table);
  }

  select(columns = "*", options?: { count?: "exact"; head?: boolean }) {
    this.columns = columns;
    this.returning = columns;
    if (options?.count === "exact") this.wantCount = true;
    if (options?.head) this.head = true;
    return this;
  }

  insert(payload: Record<string, unknown> | Record<string, unknown>[]) {
    this.mode = "insert";
    this.payload = payload;
    return this;
  }

  upsert(
    payload: Record<string, unknown> | Record<string, unknown>[],
    options?: { onConflict?: string },
  ) {
    this.mode = "upsert";
    this.payload = payload;
    this.onConflict = options?.onConflict ?? null;
    return this;
  }

  update(payload: Record<string, unknown>) {
    this.mode = "update";
    this.payload = payload;
    return this;
  }

  delete() {
    this.mode = "delete";
    return this;
  }

  eq(column: string, value: unknown) {
    this.filters.push({ kind: "eq", column, value });
    return this;
  }

  neq(column: string, value: unknown) {
    this.filters.push({ kind: "neq", column, value });
    return this;
  }

  lt(column: string, value: unknown) {
    this.filters.push({ kind: "lt", column, value });
    return this;
  }

  lte(column: string, value: unknown) {
    this.filters.push({ kind: "lte", column, value });
    return this;
  }

  gt(column: string, value: unknown) {
    this.filters.push({ kind: "gt", column, value });
    return this;
  }

  gte(column: string, value: unknown) {
    this.filters.push({ kind: "gte", column, value });
    return this;
  }

  ilike(column: string, value: string) {
    this.filters.push({ kind: "ilike", column, value });
    return this;
  }

  in(column: string, value: unknown[]) {
    this.filters.push({ kind: "in", column, value });
    return this;
  }

  is(column: string, value: unknown) {
    if (value === null) {
      this.filters.push({ kind: "is_null", column, value: null });
    } else if (value === true || value === false) {
      this.filters.push({ kind: "eq", column, value });
    } else {
      throw new Error(`Unsupported .is() value: ${String(value)}`);
    }
    return this;
  }

  not(column: string, operator: string, value: unknown) {
    if (operator === "is" && value === null) {
      this.filters.push({ kind: "is_not_null", column, value: null });
      return this;
    }
    if (operator === "is") {
      this.filters.push({ kind: "eq", column, value });
      return this;
    }
    throw new Error(`Unsupported .not() form: ${operator}`);
  }

  or(filterString: string) {
    const clauses = filterString
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
      .map(parseOrClause);
    if (clauses.length === 0) {
      // No usable clause (e.g. both optional ids absent): no filter.
      return this;
    }
    this.filters.push({ kind: "or", clauses });
    return this;
  }

  order(column: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({
      column,
      ascending: options?.ascending !== false,
      nullsFirst: options?.nullsFirst,
    });
    return this;
  }

  limit(count: number) {
    this.limitCount = count;
    return this;
  }

  range(from: number, to: number) {
    this.rangeFrom = from;
    this.rangeTo = to;
    return this;
  }

  single() {
    this.singleMode = "single";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return this as unknown as PromiseLike<QueryResult<any>>;
  }

  maybeSingle() {
    this.singleMode = "maybe";
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return this as unknown as PromiseLike<QueryResult<any>>;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  then<TResult1, TResult2>(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onfulfilled?: ((value: QueryResult<any[] | null>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ) {
    return this.execute().then(onfulfilled, onrejected);
  }

  private whereSql(params: unknown[]) {
    if (this.filters.length === 0) return "";
    const parts = this.filters.map((filter) => {
      if (filter.kind === "or") {
        return `(${filter.clauses.map((clause) => orClauseSql(clause, params)).join(" or ")})`;
      }
      const column = quoteIdent(filter.column);
      if (filter.kind === "in") {
        params.push(filter.value);
        return `${column} = any($${params.length})`;
      }
      if (filter.kind === "is_null") return `${column} is null`;
      if (filter.kind === "is_not_null") return `${column} is not null`;
      params.push(filter.value);
      const op =
        filter.kind === "eq" ? "=" :
        filter.kind === "neq" ? "<>" :
        filter.kind === "lt" ? "<" :
        filter.kind === "lte" ? "<=" :
        filter.kind === "gt" ? ">" :
        filter.kind === "gte" ? ">=" : "ilike";
      return `${column} ${op} $${params.length}`;
    });
    return ` where ${parts.join(" and ")}`;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private async execute(): Promise<QueryResult<any>> {
    try {
      await loadTableMeta(this.table);
      const types = columnTypes.get(this.table) ?? new Map<string, string>();
      const db = getSql();
      const params: unknown[] = [];
      let text = "";

      if (this.mode === "select") {
        if (this.head && this.wantCount) {
          text = `select count(*)::int as count from ${quoteIdent(this.table)}${this.whereSql(params)}`;
          const rows = await db.unsafe(text, params as never[]);
          return { data: null, error: null, count: Number(rows[0]?.count ?? 0) };
        }
        text = `select ${selectList(this.columns)} from ${quoteIdent(this.table)}${this.whereSql(params)}`;
        if (this.orders.length) {
          text += ` order by ${this.orders
            .map(
              (order) =>
                `${quoteIdent(order.column)} ${order.ascending ? "asc" : "desc"}` +
                (order.nullsFirst === true
                  ? " nulls first"
                  : order.nullsFirst === false
                    ? " nulls last"
                    : ""),
            )
            .join(", ")}`;
        }
        if (this.rangeFrom != null && this.rangeTo != null) {
          text += ` limit ${this.rangeTo - this.rangeFrom + 1} offset ${this.rangeFrom}`;
        } else if (this.limitCount != null) {
          text += ` limit ${this.limitCount}`;
        }
      } else if (this.mode === "insert" || this.mode === "upsert") {
        const rows = Array.isArray(this.payload) ? this.payload : [this.payload ?? {}];
        if (rows.length === 0) {
          return { data: [], error: null, count: null };
        }
        const columns = Object.keys(rows[0] ?? {});
        const valuesSql = rows
          .map((row) => {
            const placeholders = columns.map((column) => {
              params.push(normalizeValue(row[column], types.get(column), db));
              return `$${params.length}`;
            });
            return `(${placeholders.join(", ")})`;
          })
          .join(", ");
        text = `insert into ${quoteIdent(this.table)} (${columns.map(quoteIdent).join(", ")}) values ${valuesSql}`;
        if (this.mode === "upsert") {
          const conflict = (
            this.onConflict ?? (primaryKeys.get(this.table) ?? []).join(",")
          )
            .split(",")
            .map((part) => part.trim())
            .filter(Boolean);
          if (conflict.length === 0) {
            throw new Error(`No conflict target for upsert into ${this.table}`);
          }
          const updates = columns
            .filter((column) => !conflict.includes(column))
            .map((column) => `${quoteIdent(column)} = excluded.${quoteIdent(column)}`);
          text += ` on conflict (${conflict.map(quoteIdent).join(", ")})`;
          text += updates.length ? ` do update set ${updates.join(", ")}` : " do nothing";
        }
        if (this.returning) {
          text += ` returning ${selectList(this.returning)}`;
        }
      } else if (this.mode === "update") {
        const payload = (this.payload ?? {}) as Record<string, unknown>;
        const columns = Object.keys(payload);
        const sets = columns.map((column) => {
          params.push(normalizeValue(payload[column], types.get(column), db));
          return `${quoteIdent(column)} = $${params.length}`;
        });
        text = `update ${quoteIdent(this.table)} set ${sets.join(", ")}${this.whereSql(params)}`;
        if (this.returning) {
          text += ` returning ${selectList(this.returning)}`;
        }
      } else {
        text = `delete from ${quoteIdent(this.table)}${this.whereSql(params)}`;
        if (this.returning) {
          text += ` returning ${selectList(this.returning)}`;
        }
      }

      const rawRows = (await db.unsafe(text, params as never[])) as Record<string, unknown>[];
      const rows = rawRows.map((row) => reviveRow(row, types));

      if (this.singleMode === "single") {
        if (rows.length !== 1) {
          return {
            data: null,
            error: { message: "Expected a single row" },
            count: null,
          };
        }
        return { data: rows[0], error: null, count: null };
      }
      if (this.singleMode === "maybe") {
        return { data: rows[0] ?? null, error: null, count: null };
      }
      if (this.mode !== "select" && !this.returning) {
        return { data: null, error: null, count: null };
      }
      if (this.wantCount && this.mode === "select" && !this.head) {
        const countParams: unknown[] = [];
        const countRows = await db.unsafe(
          `select count(*)::int as count from ${quoteIdent(this.table)}${this.whereSql(countParams)}`,
          countParams as never[],
        );
        return { data: rows, error: null, count: Number(countRows[0]?.count ?? 0) };
      }
      return { data: rows, error: null, count: null };
    } catch (error) {
      return {
        data: null,
        error: { message: error instanceof Error ? error.message : String(error) },
        count: null,
      };
    }
  }
}

// Scalar functions return a single value; set-returning functions are
// queried with `select * from fn(...)`. Keep in sync with db/migrations.
const SCALAR_RPC = new Set([
  "grant_credits",
  "deduct_credits",
  "pseo_recover_stale_publish_locks",
  "pseo_publish_queue_stats",
  "growth_recent_visits_count",
  "growth_recent_api_keys_count",
  "pseo_shot_seed_recover_stale_locks",
  "pseo_shot_seed_try_lock",
  "pseo_shot_seed_release_lock",
  "pseo_shot_seed_mark_completed",
  "pseo_shot_seed_mark_failed",
  "pseo_shot_seed_queue_stats",
  "pseo_shot_seed_enqueue",
]);

const RPC_ARGS: Record<string, string[]> = {
  grant_credits: ["p_user_id", "p_amount", "p_type", "p_reference_id", "p_metadata"],
  deduct_credits: ["p_user_id", "p_credits", "p_operation", "p_api_key_id", "p_idempotency_key", "p_client_origin"],
  growth_user_summary: ["p_days"],
  growth_visit_summary: ["p_days"],
  growth_api_keys_summary: ["p_days"],
  growth_api_key_metrics: ["p_days"],
  growth_activation_funnel: ["p_days"],
  growth_x402_summary: ["p_days"],
  growth_signups_over_time: ["p_days"],
  growth_top_operations: ["p_days", "p_limit"],
  growth_usage_heatmap: ["p_days"],
  growth_visits_over_time: ["p_days"],
  growth_unconverted_paths: ["p_days", "p_limit"],
  growth_api_keys_created_over_time: ["p_days"],
  growth_activations_over_time: ["p_days"],
  growth_usage_by_key_type: ["p_days"],
  growth_api_calls_over_time: ["p_days"],
  growth_x402_by_operation: ["p_days"],
  growth_x402_over_time: ["p_days"],
  growth_x402_over_time_product: ["p_days"],
  growth_x402_over_time_discovery: ["p_days"],
  growth_render_jobs_summary: ["p_days"],
  growth_x402_recent: ["p_limit"],
  growth_x402_recent_failures: ["p_limit"],
  growth_render_jobs_recent_failures: ["p_days", "p_limit"],
  growth_render_jobs_error_breakdown: ["p_days"],
  growth_recent_visits: ["p_days", "p_limit", "p_offset"],
  growth_recent_visits_count: ["p_days"],
  growth_recent_api_keys: ["p_days", "p_limit", "p_offset"],
  growth_recent_api_keys_count: ["p_days"],
  growth_recent_activations: ["p_days", "p_limit"],
  growth_velocity_candidates: ["p_limit"],
  pseo_path_visits: ["p_days"],
  pseo_publish_queue_stats: [],
  pseo_publish_due_batch: ["p_limit", "p_worker_id", "p_excluded_templates"],
  pseo_recover_stale_publish_locks: [],
  pseo_shot_seed_queue_stats: [],
  pseo_shot_seed_due_batch: ["p_limit", "p_worker_id"],
  pseo_shot_seed_try_lock: [],
  pseo_shot_seed_release_lock: [],
  pseo_shot_seed_mark_completed: ["p_queue_id", "p_content_hash"],
  pseo_shot_seed_mark_failed: ["p_queue_id", "p_error", "p_permanent"],
  pseo_shot_seed_enqueue: ["p_slug", "p_target_url", "p_priority_score", "p_tier"],
  pseo_shot_seed_recover_stale_locks: [],
};

async function callRpc(
  name: string,
  args: Record<string, unknown> = {},
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<{ data: any; error: { message: string } | null }> {
  try {
    assertIdent(name);
    const db = getSql();
    const order = RPC_ARGS[name];
    if (!order) {
      throw new Error(`Unknown RPC ${name}`);
    }
    const params = order.map((key) => {
      const value = args[key] ?? null;
      if (value && typeof value === "object" && !Array.isArray(value)) {
        return db.json(value as never);
      }
      return value;
    });
    const placeholders = order.map((_, index) => `$${index + 1}`).join(", ");
    if (SCALAR_RPC.has(name)) {
      const rows = await db.unsafe(
        `select ${quoteIdent(name)}(${placeholders}) as value`,
        params as never[],
      );
      return { data: rows[0]?.value ?? null, error: null };
    }
    const rows = await db.unsafe(
      `select * from ${quoteIdent(name)}(${placeholders})`,
      params as never[],
    );
    return {
      data: rows.map((row) => reviveRow(row as Record<string, unknown>, new Map())),
      error: null,
    };
  } catch (error) {
    return {
      data: null,
      error: { message: error instanceof Error ? error.message : String(error) },
    };
  }
}

export function createDbClient() {
  return {
    from(table: string) {
      return new QueryBuilder(table);
    },
    rpc(name: string, args?: Record<string, unknown>) {
      return callRpc(name, args);
    },
  };
}

export type DbClient = ReturnType<typeof createDbClient>;
