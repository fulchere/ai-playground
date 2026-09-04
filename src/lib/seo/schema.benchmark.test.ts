import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  benchmarkDatasetDescription,
  benchmarkDatasetSchema,
} from "./schema";

describe("benchmarkDatasetSchema", () => {
  it("emits ForgeKit-only distributions without competitor values", () => {
    const description = benchmarkDatasetDescription("v1");
    assert.ok(description.length >= 50);
    assert.ok(description.length <= 5000);

    const schema = benchmarkDatasetSchema({
      name: "Puppeteer vs ForgeKit Screenshot API Benchmark",
      description,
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
    assert.equal(schema.description, description);
    assert.equal(schema.distribution.length, 1);
    assert.equal(schema.distribution[0].name, "ForgeKit P50");
    assert.equal(schema.distribution[0].contentSize, "3001");
    assert.equal(
      schema.distribution.some((d) => d.name.toLowerCase().includes("puppeteer")),
      false,
    );
  });

  it("rejects descriptions outside Google Dataset length bounds", () => {
    assert.throws(
      () =>
        benchmarkDatasetSchema({
          name: "Short",
          description: "too short",
          path: "/benchmarks/screenshot-api",
          dateModified: "2026-09-02",
          corpusVersion: "v1",
          variables: [],
          distributions: [],
        }),
      /50–5000/,
    );
  });
});
