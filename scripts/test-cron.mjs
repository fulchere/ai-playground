#!/usr/bin/env node
/**
 * Call a cron route with CRON_SECRET from .env.local.
 * Usage: npm run cron:test -- pseo-gsc
 *        npm run cron:test -- email
 *        npm run cron:test -- pseo-gsc --prod
 *        npm run cron:test -- pseo-gsc-inspect --limit 10
 *        npm run cron:test -- auto-refill
 *        npm run cron:test -- pseo-indexnow --prod
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import { Agent } from "undici";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_LOCAL = resolve(ROOT, ".env.local");

function loadEnvLocal() {
  if (!existsSync(ENV_LOCAL)) return;
  for (const line of readFileSync(ENV_LOCAL, "utf8").split("\n")) {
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

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const prod = process.argv.includes("--prod");
const full = process.argv.includes("--full");
const route = args[0] ?? "pseo-gsc";

const limitIdx = process.argv.indexOf("--limit");
const limitArg =
  limitIdx !== -1 && process.argv[limitIdx + 1]
    ? process.argv[limitIdx + 1]
    : null;

const secret = process.env.CRON_SECRET?.trim();
if (!secret) {
  console.error("CRON_SECRET not set in .env.local");
  process.exit(1);
}

const base =
  process.env.CRON_TEST_URL?.trim() ||
  (prod
    ? (process.env.NEXT_PUBLIC_APP_URL ?? "https://useforgekit.dev")
    : "http://localhost:3000");

const url = new URL(`${base.replace(/\/$/, "")}/api/cron/${route}`);
const useInspectStream = route === "pseo-gsc-inspect";

if (useInspectStream) {
  const limit = full ? "300" : (limitArg ?? "10");
  url.searchParams.set("limit", limit);
  url.searchParams.set("stream", "1");
  if (!full && !limitArg) {
    console.error(
      `pseo-gsc-inspect: limit=${limit}, streaming progress (pass --full for 300 URLs)`,
    );
  } else if (full) {
    console.error(
      "pseo-gsc-inspect: full run (~300 URLs, may take 5-10+ min). Timeouts extended.",
    );
  }
}

/** Node fetch defaults to a 5m headers timeout; full inspect runs can exceed that. */
const INSPECT_FETCH_TIMEOUT_MS = 20 * 60 * 1000;
const inspectAgent = new Agent({
  headersTimeout: INSPECT_FETCH_TIMEOUT_MS,
  bodyTimeout: INSPECT_FETCH_TIMEOUT_MS,
  connectTimeout: 60_000,
});

async function readNdjsonStream(response) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let finalBody = null;
  let failed = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.trim()) continue;
      let event;
      try {
        event = JSON.parse(line);
      } catch {
        console.error("invalid stream line:", line);
        continue;
      }

      if (event.type === "ready") {
        console.error(`Connected - inspecting up to ${event.limit} URL(s)...`);
      } else if (event.type === "start") {
        console.error(`Inspecting up to ${event.limit} URL(s)...`);
      } else if (event.type === "progress") {
        const pct = Math.round((event.index / event.total) * 100);
        const state = event.coverageState ?? event.verdict ?? "?";
        console.error(`[${event.index}/${event.total}] (${pct}%) ${state} ${event.url}`);
      } else if (event.type === "done") {
        finalBody = event;
      } else if (event.type === "error") {
        finalBody = { ok: false, error: event.error };
        failed = true;
      }
    }
  }

  return { body: finalBody, failed };
}

const res = await fetch(url.toString(), {
  headers: { Authorization: `Bearer ${secret}` },
  ...(useInspectStream ? { dispatcher: inspectAgent } : {}),
});

let body;
let failed = !res.ok;

if (useInspectStream && res.body) {
  const streamed = await readNdjsonStream(res);
  body = streamed.body ?? { ok: false, error: "no final event from stream" };
  failed = failed || streamed.failed || body.ok === false;
} else {
  const text = await res.text();
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
}

console.log(JSON.stringify(body, null, 2));
console.error(`\n${res.status} ${res.statusText} ← ${url.toString()}`);

if (failed) process.exit(1);
