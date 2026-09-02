"use client";

import { useCallback, useEffect, useRef } from "react";
import ForceGraph3DLib from "react-force-graph-3d";
import type { ForceGraphMethods } from "react-force-graph-3d";

interface GraphNodeDatum {
  id: string;
  name: string;
  val: number;
  color: string;
  layer: number;
  kind: string;
  blocked?: boolean;
  pathActive?: boolean;
  dimmed?: boolean;
  x?: number;
  y?: number;
  z?: number;
}

interface GraphLinkDatum {
  source: string | GraphNodeDatum;
  target: string | GraphNodeDatum;
  rel: string;
  color: string;
}

interface SiteGraph3DCanvasProps {
  data: {
    nodes: GraphNodeDatum[];
    links: GraphLinkDatum[];
  };
  selectedId: string | null;
  onNodeClick: (id: string) => void;
}

export default function SiteGraph3DCanvas({
  data,
  selectedId,
  onNodeClick,
}: SiteGraph3DCanvasProps) {
  const ref = useRef<ForceGraphMethods<GraphNodeDatum, GraphLinkDatum> | undefined>(
    undefined,
  );

  const handleNodeColor = useCallback(
    (node: GraphNodeDatum) => {
      if (node.id === selectedId) return "#ffffff";
      if (node.dimmed) return "rgba(100,116,139,0.35)";
      return node.color;
    },
    [selectedId],
  );

  useEffect(() => {
    const api = ref.current;
    if (!api || !selectedId) return;
    const node = data.nodes.find((n) => n.id === selectedId);
    if (
      node &&
      typeof node.x === "number" &&
      typeof node.y === "number" &&
      typeof node.z === "number"
    ) {
      const lookAt = { x: node.x, y: node.y, z: node.z };
      api.cameraPosition({ x: node.x, y: node.y, z: node.z + 120 }, lookAt, 800);
    }
  }, [selectedId, data.nodes]);

  return (
    <div className="h-[560px] overflow-hidden rounded-lg border border-border bg-[#0a0c10]">
      <ForceGraph3DLib
        ref={ref}
        graphData={data}
        backgroundColor="#0a0c10"
        nodeLabel={(node) => `${node.name} (${node.kind})`}
        nodeVal="val"
        nodeColor={handleNodeColor}
        nodeOpacity={0.92}
        linkColor={(link) => link.color}
        linkOpacity={0.85}
        linkWidth={(link) => (link.rel === "gates" ? 1.5 : 0.6)}
        linkDirectionalParticles={(link) => (link.rel === "gates" ? 2 : 0)}
        linkDirectionalParticleWidth={2}
        warmupTicks={120}
        cooldownTicks={0}
        dagMode="td"
        dagLevelDistance={40}
        onNodeClick={(node) => onNodeClick(node.id)}
        enableNodeDrag
      />
    </div>
  );
}
