import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildIndexes,
  detectCycles,
  finalizeGraph,
  shortestPath,
  type SiteGraphEdge,
  type SiteGraphNode,
} from "./schema";

const sampleNodes: SiteGraphNode[] = [
  { id: "a", kind: "backlog", label: "A", layer: 0 },
  { id: "b", kind: "backlog", label: "B", layer: 0 },
  { id: "c", kind: "backlog", label: "C", layer: 0 },
];

describe("detectCycles", () => {
  it("finds depends_on cycles", () => {
    const edges: SiteGraphEdge[] = [
      { id: "1", source: "a", target: "b", rel: "depends_on" },
      { id: "2", source: "b", target: "c", rel: "depends_on" },
      { id: "3", source: "c", target: "a", rel: "depends_on" },
    ];
    const cycles = detectCycles(edges);
    assert.ok(cycles.length > 0);
  });

  it("ignores references edges", () => {
    const edges: SiteGraphEdge[] = [
      { id: "1", source: "a", target: "b", rel: "references" },
      { id: "2", source: "b", target: "a", rel: "references" },
    ];
    assert.equal(detectCycles(edges).length, 0);
  });
});

describe("shortestPath", () => {
  it("returns path between connected nodes", () => {
    const edges: SiteGraphEdge[] = [
      { id: "1", source: "a", target: "b", rel: "depends_on" },
      { id: "2", source: "b", target: "c", rel: "implements" },
    ];
    const path = shortestPath(edges, "a", "c");
    assert.deepEqual(path, ["a", "b", "c"]);
  });
});

describe("buildIndexes", () => {
  it("builds adjacency lists", () => {
    const edges: SiteGraphEdge[] = [
      { id: "1", source: "a", target: "b", rel: "references" },
    ];
    const indexes = buildIndexes(sampleNodes, edges);
    assert.deepEqual(indexes.adjacency.a?.out, ["b"]);
    assert.deepEqual(indexes.adjacency.b?.in, ["a"]);
  });
});

describe("finalizeGraph", () => {
  it("flags backlog without playbook", () => {
    const nodes: SiteGraphNode[] = [
      { id: "doc:todo/foo", kind: "backlog", label: "Foo", layer: 0, path: "docs/todo/foo.md" },
    ];
    const graph = finalizeGraph(nodes, [], []);
    assert.ok(graph.stats.errors.some((e) => e.includes("Backlog without playbook")));
  });
});
