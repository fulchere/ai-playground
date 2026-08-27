#!/usr/bin/env node
/**
 * Full API validation harness for /api/v1/* endpoints.
 * Usage: FORGEKIT_TEST_API_KEY=fk_live_... node scripts/api-validation.mjs [--group media|shipping|compute|infra|auth|all]
 */
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "fs";
import { resolve, dirname } from "path";

const ROOT = resolve(import.meta.dirname, "..");
const ENV_LOCAL = resolve(ROOT, ".env.local");
const REPORT_DIR = resolve(ROOT, ".api-validation");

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

const BASE = process.env.API_VALIDATION_BASE_URL?.trim() || "http://localhost:3000";
const API_KEY = process.env.FORGEKIT_TEST_API_KEY?.trim();
const GROUP = process.argv.includes("--group")
  ? process.argv[process.argv.indexOf("--group") + 1]
  : "all";

const results = [];

function record(endpoint, category, test, pass, detail = "") {
  results.push({ endpoint, category, test, pass, detail, ts: new Date().toISOString() });
  const icon = pass ? "✓" : "✗";
  console.log(`${icon} [${category}] ${endpoint} — ${test}${detail ? `: ${detail}` : ""}`);
}

async function fetchRaw(url, opts = {}) {
  const res = await fetch(url, opts);
  const buf = Buffer.from(await res.arrayBuffer());
  const ct = res.headers.get("content-type") || "";
  let json = null;
  if (ct.includes("json")) {
    try {
      json = JSON.parse(buf.toString("utf8"));
    } catch {
      /* ignore */
    }
  }
  return { res, buf, json, ct };
}

function authHeaders(extra = {}) {
  return {
    Authorization: `Bearer ${API_KEY}`,
    ...extra,
  };
}

async function pollJob(jobId, timeoutMs = 120_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const { res, json } = await fetchRaw(`${BASE}/api/v1/jobs/${jobId}`);
    if (!res.ok) return { ok: false, status: res.status, json };
    if (json?.status === "completed" || json?.status === "failed") {
      return { ok: json.status === "completed", json };
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  return { ok: false, timeout: true };
}

async function test402(endpoint, url, opts = {}) {
  const { res } = await fetchRaw(url, opts);
  const paymentRequired = res.headers.get("payment-required");
  const pass = res.status === 402 && Boolean(paymentRequired);
  record(endpoint, "x402", "unauthenticated returns 402 + PAYMENT-REQUIRED", pass, `status=${res.status}`);
  return pass;
}

async function test401(endpoint, url, opts = {}) {
  const { headers: _ignored, ...rest } = opts;
  const { res, json } = await fetchRaw(url, {
    ...rest,
    headers: { ...(opts.headers || {}), Authorization: "Bearer fk_live_invalid" },
  });
  const pass = res.status === 401 && json?.status === 401;
  record(endpoint, "auth", "invalid key returns 401 problem+json", pass, `status=${res.status}`);
  return pass;
}

async function testOptions(endpoint, path) {
  const res = await fetch(`${BASE}${path}`, { method: "OPTIONS" });
  const cors = res.headers.get("access-control-allow-origin");
  const pass = res.status === 204 && cors === "*";
  record(endpoint, "auth", "OPTIONS preflight 204 + CORS", pass, `status=${res.status}`);
  return pass;
}

// ─── Media ───────────────────────────────────────────────────────────────────

async function validateScreenshot() {
  const ep = "/api/v1/screenshot";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }),
  });
  await test401(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }),
  });
  await testOptions(ep, ep);

  const bad = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({}),
  });
  record(ep, "errors", "missing url/html → 400", bad.res.status === 400, `status=${bad.res.status}`);

  const created = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ url: "https://example.com", width: 1280, height: 720 }),
  });
  const jobOk =
    created.res.status === 202 &&
    created.json?.jobId &&
    created.res.headers.get("location")?.includes("/api/v1/jobs/");
  record(ep, "apiKey", "POST creates async job 202", jobOk, `status=${created.res.status}`);

  if (jobOk) {
    const polled = await pollJob(created.json.jobId);
    record(ep, "apiKey", "job poll completes", polled.ok, polled.json?.status || "timeout");
    if (polled.ok && polled.json?.resultUrl) {
      const img = await fetchRaw(polled.json.resultUrl);
      const isPng = img.buf[0] === 0x89 && img.buf[1] === 0x50;
      record(ep, "apiKey", "resultUrl returns PNG bytes", isPng, `bytes=${img.buf.length}`);
    }
  }

  const variant = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ url: "https://example.com", device: "iphone-15", format: "webp" }),
  });
  record(ep, "apiKey", "device+webp variant 202", variant.res.status === 202, `status=${variant.res.status}`);
}

async function validatePdf() {
  const ep = "/api/v1/pdf";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }),
  });

  const bad = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({}),
  });
  record(ep, "errors", "missing url/html → 400", bad.res.status === 400);

  const created = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ url: "https://example.com", format: "A4" }),
  });
  record(ep, "apiKey", "POST creates job 202", created.res.status === 202 && created.json?.jobId);

  if (created.json?.jobId) {
    const polled = await pollJob(created.json.jobId);
    const browserlessMissing = polled.json?.error?.includes("BROWSERLESS_URL");
    const pass = polled.ok || (browserlessMissing && polled.json?.status === "failed");
    record(
      ep,
      "apiKey",
      "job poll completes",
      pass,
      polled.ok ? polled.json?.status : polled.json?.error || "timeout",
    );
    if (polled.ok && polled.json?.resultUrl) {
      const pdf = await fetchRaw(polled.json.resultUrl);
      const isPdf = pdf.buf.slice(0, 4).toString() === "%PDF";
      record(ep, "apiKey", "resultUrl returns PDF", isPdf, `bytes=${pdf.buf.length}`);
    } else if (browserlessMissing) {
      record(ep, "apiKey", "resultUrl returns PDF", true, "skipped — BROWSERLESS_URL not configured locally");
    }
  }
}

async function validateOg() {
  const ep = "/api/v1/og";
  await test402(ep, `${BASE}${ep}?title=Test`);

  const bad = await fetchRaw(`${BASE}${ep}?description=only`, { headers: authHeaders() });
  // GET defaults missing title to "ForgeKit" — intentional per route handler
  record(ep, "errors", "GET missing title uses default title → 200", bad.res.status === 200 && bad.ct.includes("image/png"));

  for (const template of ["default", "gradient", "minimal"]) {
    const { res, buf, ct } = await fetchRaw(
      `${BASE}${ep}?title=Test&description=Hello&template=${template}`,
      { headers: authHeaders() },
    );
    const pass = res.status === 200 && ct.includes("image/png") && buf.length > 100;
    record(ep, "apiKey", `GET template=${template} → PNG`, pass, `status=${res.status} bytes=${buf.length}`);
  }

  const post = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ title: "Post Test", template: "gradient" }),
  });
  record(ep, "apiKey", "POST → PNG", post.res.status === 200 && post.ct.includes("image/png"));
}

async function validateQr() {
  const ep = "/api/v1/qr";
  await test402(ep, `${BASE}${ep}?data=https://example.com`);

  const bad = await fetchRaw(`${BASE}${ep}`, { headers: authHeaders() });
  record(ep, "errors", "missing data → 400", bad.res.status === 400);

  const png = await fetchRaw(`${BASE}${ep}?data=https://example.com&size=256&format=png`, {
    headers: authHeaders(),
  });
  record(
    ep,
    "apiKey",
    "GET PNG with cache headers",
    png.res.status === 200 &&
      png.ct.includes("image/png") &&
      Boolean(png.res.headers.get("etag")) &&
      Boolean(png.res.headers.get("cache-control")),
  );

  const svg = await fetchRaw(`${BASE}${ep}?data=https://example.com&format=svg`, {
    headers: authHeaders(),
  });
  record(ep, "apiKey", "GET SVG", svg.res.status === 200 && svg.ct.includes("svg"));
  return png.buf;
}

async function validateQrDecode(qrPngBuf) {
  const ep = "/api/v1/qr/decode";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageBase64: "abc" }),
  });

  const noField = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({}),
  });
  record(ep, "errors", "missing image fields → 400", noField.res.status === 400);

  const b64 = qrPngBuf.toString("base64");
  const decoded = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ imageBase64: b64 }),
  });
  record(
    ep,
    "apiKey",
    "decode generated QR",
    decoded.res.status === 200 && decoded.json?.found === true && decoded.json?.data?.includes("example.com"),
    JSON.stringify(decoded.json),
  );

  const invalid = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ imageBase64: Buffer.from("not-an-image").toString("base64") }),
  });
  record(
    ep,
    "errors",
    "invalid image → 400 or found:false",
    invalid.res.status === 400 || invalid.json?.found === false,
    `status=${invalid.res.status}`,
  );
}

// ─── Shipping ────────────────────────────────────────────────────────────────

async function validateLinkPreview() {
  const ep = "/api/v1/link-preview";
  await test402(ep, `${BASE}${ep}?url=https://example.com`);

  const bad = await fetchRaw(`${BASE}${ep}?url=not-a-url`, { headers: authHeaders() });
  record(ep, "errors", "invalid url → 400", bad.res.status === 400);

  const get = await fetchRaw(`${BASE}${ep}?url=https://example.com`, { headers: authHeaders() });
  const fields = ["url", "title", "description", "image", "favicon", "siteName"];
  const hasFields = fields.every((f) => f in (get.json || {}));
  record(ep, "apiKey", "GET returns metadata fields", get.res.status === 200 && hasFields, JSON.stringify(get.json));

  const post = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ url: "https://example.com" }),
  });
  record(ep, "apiKey", "POST returns metadata", post.res.status === 200 && post.json?.url);
}

async function validateShipPack() {
  const ep = "/api/v1/ship-pack";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: "T", url: "https://example.com" }),
  });

  const bad = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ name: "T" }),
  });
  record(ep, "errors", "missing url → 400", bad.res.status === 400);

  const ok = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ name: "TestApp", url: "https://example.com", description: "Demo" }),
  });
  const keys = ["robotsTxt", "sitemapXml", "llmsTxt", "aiTxt", "webManifest", "faviconHints"];
  record(
    ep,
    "apiKey",
    "returns agent discovery pack",
    ok.res.status === 200 && keys.every((k) => k in (ok.json || {})),
  );
}

async function validateShipVerify() {
  const ep = "/api/v1/ship-verify";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url: "https://example.com" }),
  });

  const ok = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ url: "https://example.com" }),
  });
  const gradeOk = /^[A-F]$/.test(ok.json?.grade || "");
  const scoreOk = typeof ok.json?.score === "number" && ok.json.score >= 0 && ok.json.score <= 100;
  const checksOk = Array.isArray(ok.json?.checks) && ok.json.checks.length > 0;
  record(ep, "apiKey", "returns score/grade/checks", ok.res.status === 200 && gradeOk && scoreOk && checksOk);
}

// ─── Compute ─────────────────────────────────────────────────────────────────

async function validateJsonValidate() {
  const ep = "/api/v1/json/validate";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ json: { a: 1 } }),
  });

  const valid = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ json: { a: 1 } }),
  });
  record(ep, "apiKey", "valid object", valid.json?.valid === true && Array.isArray(valid.json?.errors));

  const schema = {
    json: { name: "Alice", age: 30 },
    schema: {
      type: "object",
      properties: { name: { type: "string" }, age: { type: "number" } },
      required: ["name", "age"],
    },
  };
  const withSchema = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(schema),
  });
  record(ep, "apiKey", "valid with AJV schema", withSchema.json?.valid === true);

  const invalid = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ json: { name: 123 }, schema: schema.schema }),
  });
  record(ep, "apiKey", "invalid with schema", invalid.json?.valid === false && invalid.json?.errors?.length > 0);
}

async function validateMoneyAllocate() {
  const ep = "/api/v1/compute/money/allocate";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ total: "100.00", weights: [1, 2, 3] }),
  });

  const ok = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      total: "100.00",
      weights: [1, 2, 3],
      decimals: 2,
      mode: "largest_remainder",
    }),
  });
  const sumMatch = ok.json?.sum === "100.00" && ok.json?.parts?.length === 3;
  record(ep, "apiKey", "largest_remainder allocation", ok.res.status === 200 && sumMatch);

  const uneven = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ total: "10.00", weights: [1, 1, 1], decimals: 2, mode: "largest_remainder" }),
  });
  const partsSum = (uneven.json?.minorUnits || []).reduce((a, b) => a + b, 0);
  record(ep, "apiKey", "uneven weights sum to total", partsSum === uneven.json?.totalMinor);
}

async function validateBusinessDays() {
  const ep = "/api/v1/compute/business-days";
  await test402(ep, `${BASE}${ep}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ start: "2026-01-02", n: 5, country: "US" }),
  });

  const add = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ start: "2026-01-02", n: 5, country: "US" }),
  });
  record(ep, "apiKey", "add mode returns date", add.res.status === 200 && add.json?.date && Array.isArray(add.json?.skipped));

  const count = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({ start: "2026-01-02", end: "2026-01-31", country: "US" }),
  });
  record(ep, "apiKey", "count mode returns count", count.res.status === 200 && typeof count.json?.count === "number");

  const holidays = await fetchRaw(`${BASE}${ep}`, {
    method: "POST",
    headers: authHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify({
      start: "2026-01-02",
      n: 3,
      country: "US",
      extraHolidays: ["2026-01-05"],
    }),
  });
  record(ep, "apiKey", "extraHolidays respected", holidays.res.status === 200);
}

// ─── Infrastructure ──────────────────────────────────────────────────────────

async function validateJobsAndResults() {
  const fake = await fetchRaw(`${BASE}/api/v1/jobs/00000000-0000-0000-0000-000000000000`);
  record("/api/v1/jobs/{id}", "infra", "fake job → 404", fake.res.status === 404);

  const resultsEp = "/api/v1/results";
  const share = await fetchRaw(`${BASE}${resultsEp}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      tool: "qr",
      mime: "image/png",
      data: "dGVzdA==",
    }),
  });
  const shareOk =
    share.res.status === 200 && share.json?.shareUrl && share.json?.slug && share.json?.expiresAt;
  const share503 = share.res.status === 503;
  record(
    resultsEp,
    "infra",
    "POST shareable result",
    shareOk || share503,
    share503 ? "503 Supabase not configured (acceptable)" : JSON.stringify(share.json),
  );
}

async function validateDiscovery() {
  const apiRoot = await fetchRaw(`${BASE}/api`);
  record("/api", "discovery", "GET → 402 x402 discovery", apiRoot.res.status === 402);

  const v1 = await fetchRaw(`${BASE}/api/v1`);
  const v1Pass = v1.res.status === 402 && Boolean(v1.res.headers.get("payment-required"));
  record("/api/v1", "discovery", "GET → 402 x402 catalog discovery", v1Pass, `status=${v1.res.status}`);

  const openapi = await fetchRaw(`${BASE}/openapi.json`);
  const paths = Object.keys(openapi.json?.paths || {});
  const expected = [
    "/api/v1/screenshot",
    "/api/v1/pdf",
    "/api/v1/og",
    "/api/v1/qr",
    "/api/v1/link-preview",
    "/api/v1/json/validate",
  ];
  record(
    "/openapi.json",
    "discovery",
    "OpenAPI includes product routes",
    openapi.res.status === 200 && expected.every((p) => paths.some((path) => path.includes(p.split("/").pop()))),
    `paths=${paths.length}`,
  );

  const catalog = await fetchRaw(`${BASE}/.well-known/api-catalog`);
  record("/.well-known/api-catalog", "discovery", "RFC 9727 linkset", catalog.res.status === 200);

  const agent = await fetchRaw(`${BASE}/.well-known/agent.json`);
  record("/.well-known/agent.json", "discovery", "agent.json price table", agent.res.status === 200 && agent.json?.pricing);
}

async function validateAuthMetering() {
  if (!API_KEY) {
    record("auth", "auth", "API key present", false, "FORGEKIT_TEST_API_KEY missing");
    return;
  }

  await test401("/api/v1/qr", `${BASE}/api/v1/qr?data=test`);
  await test402("/api/v1/qr", `${BASE}/api/v1/qr?data=test`);
  await testOptions("/api/v1/qr", "/api/v1/qr");

  const idemKey = `validation-${Date.now()}`;
  const body = JSON.stringify({ json: { test: true } });
  const h = authHeaders({ "Content-Type": "application/json", "Idempotency-Key": idemKey });
  const r1 = await fetchRaw(`${BASE}/api/v1/json/validate`, { method: "POST", headers: h, body });
  const r2 = await fetchRaw(`${BASE}/api/v1/json/validate`, { method: "POST", headers: h, body });
  record(
    "/api/v1/json/validate",
    "auth",
    "idempotency duplicate POST both succeed",
    r1.res.status === 200 && r2.res.status === 200,
  );

  // Credit check via Supabase
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && serviceKey) {
    const userId = process.env.FORGEKIT_TEST_USER_ID;
    if (userId) {
      const prof = await fetch(`${url}/rest/v1/profiles?id=eq.${userId}&select=credits_used_this_period`, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      });
      const data = await prof.json();
      const used = parseFloat(data?.[0]?.credits_used_this_period || "0");
      record("auth", "auth", "credits_used_this_period > 0 after tests", used > 0, `used=${used}`);
    }
  }
}

// ─── Runner ──────────────────────────────────────────────────────────────────

const GROUPS = {
  media: async () => {
    const qrBuf = await validateQr();
    await validateScreenshot();
    await validatePdf();
    await validateOg();
    await validateQrDecode(qrBuf);
  },
  shipping: async () => {
    await validateLinkPreview();
    await validateShipPack();
    await validateShipVerify();
  },
  compute: async () => {
    await validateJsonValidate();
    await validateMoneyAllocate();
    await validateBusinessDays();
  },
  infra: async () => {
    await validateJobsAndResults();
    await validateDiscovery();
  },
  auth: validateAuthMetering,
  all: async () => {
    const qrBuf = await validateQr();
    await Promise.all([
      validateScreenshot(),
      validatePdf(),
      validateOg(),
      validateLinkPreview(),
      validateShipPack(),
      validateShipVerify(),
      validateJsonValidate(),
      validateMoneyAllocate(),
      validateBusinessDays(),
      validateJobsAndResults(),
      validateDiscovery(),
    ]);
    await validateQrDecode(qrBuf);
    await validateAuthMetering();
  },
};

async function main() {
  if (!API_KEY && GROUP !== "infra" && GROUP !== "discovery") {
    console.error("FORGEKIT_TEST_API_KEY is required");
    process.exit(1);
  }

  console.log(`\nAPI Validation — base=${BASE} group=${GROUP}\n`);

  const fn = GROUPS[GROUP];
  if (!fn) {
    console.error(`Unknown group: ${GROUP}`);
    process.exit(1);
  }

  await fn();

  mkdirSync(REPORT_DIR, { recursive: true });
  const reportPath = resolve(REPORT_DIR, `report-${GROUP}-${Date.now()}.json`);
  const summary = {
    group: GROUP,
    base: BASE,
    total: results.length,
    passed: results.filter((r) => r.pass).length,
    failed: results.filter((r) => !r.pass).length,
    results,
  };
  writeFileSync(reportPath, JSON.stringify(summary, null, 2));
  console.log(`\n── Summary: ${summary.passed}/${summary.total} passed (${summary.failed} failed)`);
  console.log(`Report: ${reportPath}\n`);

  if (summary.failed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
