import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildGscReport, type GscPageMetrics } from "./search-analytics";

const publishedByTemplate: Record<string, number> = {
  comparison: 12,
  alternative: 12,
  integration: 100,
  screenshot: 1000,
  pdf: 10,
  qr: 200,
  best_api: 84,
};

const fixtureMetrics: GscPageMetrics[] = [
  {
    page: "https://useforgekit.dev/comparisons/puppeteer-vs-forgekit",
    template: "comparison",
    clicks: 10,
    impressions: 100,
    ctr: 0.1,
    position: 5,
  },
  {
    page: "https://useforgekit.dev/comparisons/playwright-vs-forgekit",
    template: "comparison",
    clicks: 4,
    impressions: 40,
    ctr: 0.1,
    position: 6,
  },
  {
    page: "https://useforgekit.dev/integrations/nextjs",
    template: "integration",
    clicks: 5,
    impressions: 50,
    ctr: 0.1,
    position: 8,
  },
  {
    page: "https://useforgekit.dev/screenshots/github-com",
    template: "screenshot",
    clicks: 2,
    impressions: 20,
    ctr: 0.1,
    position: 12,
  },
];

describe("buildGscReport", () => {
  it("computes totals and segment index rates from page metrics", () => {
    const report = buildGscReport(
      fixtureMetrics,
      publishedByTemplate,
      "sc-domain:useforgekit.dev",
      "2026-08-01",
      "2026-08-29",
    );

    assert.equal(report.configured, true);
    assert.equal(report.totals.pagesInSearch, 4);
    assert.equal(report.totals.published, 1418);
    assert.equal(report.totals.indexRate, 0.003);
    assert.equal(report.totals.clicks, 21);
    assert.equal(report.totals.impressions, 210);
    assert.ok(Array.isArray(report.segments));
    assert.ok(report.segments.length > 0);

    const comparison = report.segments.find((s) => s.template === "comparison");
    assert.ok(comparison);
    assert.equal(comparison!.pagesInSearch, 2);
    assert.equal(comparison!.indexRate, 0.167);
    assert.equal(comparison!.isCommercial, true);
  });

  it("weights commercial vs informational CTR in pilot gate", () => {
    const report = buildGscReport(
      fixtureMetrics,
      publishedByTemplate,
      "sc-domain:useforgekit.dev",
      "2026-08-01",
      "2026-08-29",
    );

    assert.equal(report.pilotGate.ctrCommercial.current, 0.1);
    assert.equal(report.pilotGate.ctrInformational.current, 0.1);
    assert.equal(report.pilotGate.indexation.target, 0.7);
    assert.equal(report.pilotGate.indexation.current, report.totals.indexRate);
  });

  it("handles empty metrics without throwing", () => {
    const report = buildGscReport(
      [],
      publishedByTemplate,
      "sc-domain:useforgekit.dev",
      "2026-08-01",
      "2026-08-29",
    );

    assert.equal(report.totals.pagesInSearch, 0);
    assert.equal(report.totals.indexRate, 0);
    assert.equal(report.pilotGate.indexation.current, 0);
    assert.equal(report.pilotGate.indexation.passed, false);
  });
});
