import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { benchmarkDatasetSchema } from "./schema";

describe("benchmarkDatasetSchema", () => {
  it("emits ForgeKit-only distributions without competitor values", () => {
    const schema = benchmarkDatasetSchema({
      name: "Puppeteer vs ForgeKit Screenshot API Benchmark",
      description: "P50/P95 latency on frozen corpus v1",
      path: "/comparisons/puppeteer-vs-forgekit",
      dateModified: "2026-09-02",
      corpusVersion: "v1",
      variables: [
        {
          name: "p50_response_ms",
          description: "Median end-to-end latency",
          unitText: "millisecond",
        },
      ],
      distributions: [
        {
          propertyID: "forgekit_p50",
          name: "ForgeKit P50",
          value: 3001,
          unitText: "ms",
        },
      ],
    });

    assert.equal(schema["@type"], "Dataset");
    assert.equal(schema.distribution.length, 1);
    assert.equal(schema.distribution[0].name, "ForgeKit P50");
    assert.equal(schema.distribution[0].contentSize, "3001");
    assert.equal(
      schema.distribution.some((d) => d.name.toLowerCase().includes("puppeteer")),
      false,
    );
  });
});
