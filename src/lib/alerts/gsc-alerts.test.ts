import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { crawledNotIndexedAlert } from "./gsc-alerts";

const baseSummary = {
  inspectedCount: 100,
  crawledNotIndexedCount: 4,
  crawledNotIndexedRate: 0.04,
  coverageStates: [{ state: "Crawled - currently not indexed", count: 4 }],
  byTemplate: [{ template: "integration", pass: 2, total: 10 }],
};

describe("crawledNotIndexedAlert", () => {
  it("returns null below threshold", () => {
    assert.equal(crawledNotIndexedAlert(baseSummary), null);
  });

  it("returns null when inspected count is too low", () => {
    const alert = crawledNotIndexedAlert({
      ...baseSummary,
      inspectedCount: 10,
      crawledNotIndexedCount: 2,
      crawledNotIndexedRate: 0.2,
    });
    assert.equal(alert, null);
  });

  it("returns alert above threshold", () => {
    const alert = crawledNotIndexedAlert({
      ...baseSummary,
      crawledNotIndexedCount: 6,
      crawledNotIndexedRate: 0.051,
    });
    assert.ok(alert);
    assert.match(alert!.subject, /Crawled-not-indexed/);
    assert.match(alert!.lines.join("\n"), /6\/100/);
    assert.match(alert!.lines.join("\n"), /pseo:url-triage/);
  });
});
