import assert from "node:assert/strict";

export function validateRunArtifact(run) {
  assert.equal(run.schemaVersion, 1, "schemaVersion must be 1");
  assert.ok(run.week, "week required");
  assert.ok(run.measuredAt, "measuredAt required");
  assert.ok(run.corpus?.urlCount > 0, "corpus.urlCount required");
  assert.ok(run.config?.runsPerUrl > 0, "config.runsPerUrl required");
  assert.ok(Array.isArray(run.config?.providers), "config.providers required");

  for (const provider of run.config.providers) {
    const data = run.providers?.[provider];
    assert.ok(data, `providers.${provider} missing`);
    assert.ok(data.aggregate, `providers.${provider}.aggregate missing`);
    assert.ok(
      typeof data.aggregate.p50Ms === "number",
      `providers.${provider}.aggregate.p50Ms must be number`,
    );
    assert.ok(
      typeof data.aggregate.p95Ms === "number",
      `providers.${provider}.aggregate.p95Ms must be number`,
    );
    assert.ok(
      typeof data.aggregate.successRate === "number",
      `providers.${provider}.aggregate.successRate must be number`,
    );
    assert.ok(Array.isArray(data.urls), `providers.${provider}.urls must be array`);
    for (const url of data.urls) {
      assert.ok(url.id, "url.id required");
      assert.ok(url.url, "url.url required");
      assert.ok(Array.isArray(url.runs), "url.runs required");
    }
  }
}

export function validateCorpus(corpus) {
  assert.ok(corpus.urls?.length > 0, "corpus urls required");
  assert.ok(corpus.defaults?.runsPerUrl > 0, "defaults.runsPerUrl required");
  for (const entry of corpus.urls) {
    assert.ok(entry.id, "url id required");
    assert.ok(entry.url, "url required");
  }
}
