import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Competitor } from "./types";
import {
  benchmarkLatencyRow,
  comparisonFeatureRows,
  comparisonTableRows,
  formatLatencyMs,
} from "./templates";

const pendingCompetitor: Competitor = {
  slug: "puppeteer",
  name: "Puppeteer",
  category: "browser-automation",
  pricingTiers: [{ name: "Self-hosted", price: 0, unit: "month" }],
  featureMatrix: {
    managed_infrastructure: false,
    javascript_rendering: true,
    pdf_generation: true,
    mcp_support: false,
    free_tier: true,
    rate_limit_per_min: 60,
    sdk_languages: "Node.js",
  },
  strengths: ["Full browser control"],
  weaknesses: ["Requires server infrastructure"],
  lastVerified: "2026-09-01",
  benchmarkSnapshot: { status: "pending", provider: "puppeteer" },
};

describe("formatLatencyMs", () => {
  it("returns pending label when snapshot is pending", () => {
    assert.equal(
      formatLatencyMs(null, { status: "pending", provider: "puppeteer" }),
      "Pending measurement",
    );
  });

  it("returns pending label when ms is null", () => {
    assert.equal(formatLatencyMs(null, { status: "measured", provider: "forgekit" }), "Pending measurement");
  });

  it("formats measured latency", () => {
    assert.equal(
      formatLatencyMs(1200, { status: "measured", provider: "forgekit", measuredAt: "2026-09-01" }),
      "1200ms",
    );
  });
});

describe("comparisonFeatureRows", () => {
  it("omits latency row from feature matrix", () => {
    const rows = comparisonFeatureRows(pendingCompetitor);
    assert.equal(
      rows.some((r) => r.feature.includes("P50") || r.feature.includes("response time")),
      false,
    );
  });
});

describe("benchmarkLatencyRow", () => {
  it("keeps competitor pending when unmeasured", () => {
    const latency = benchmarkLatencyRow(pendingCompetitor);
    assert.equal(latency.competitorMs, null);
    assert.equal(latency.competitorSnapshot?.status, "pending");
  });
});

describe("comparisonTableRows", () => {
  it("shows pending competitor latency when unmeasured", () => {
    const rows = comparisonTableRows(pendingCompetitor);
    const latency = rows.find((r) => r.feature === "P50 response time (CI corpus)");
    assert.ok(latency);
    assert.equal(latency!.competitor, "Pending measurement");
  });
});
