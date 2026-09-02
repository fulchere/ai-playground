"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  fy?: number;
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
  const containerRef = useRef<HTMLDivElement>(null);
  const graphRef = useRef<ForceGraphMethods<GraphNodeDatum, GraphLinkDatum> | undefined>(
    undefined,
  );
  const hasZoomedRef = useRef(false);
  const [dimensions, setDimensions] = useState({ width: 800, height: 560 });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const updateSize = () => {
      const { width, height } = element.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setDimensions({ width: Math.floor(width), height: Math.floor(height) });
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    hasZoomedRef.current = false;
  }, [data.nodes.length, data.links.length]);

  const layoutData = {
    nodes: data.nodes.map((node) => ({
      ...node,
      fy: node.layer * 55,
    })),
    links: data.links,
  };

  const handleNodeColor = useCallback(
    (node: GraphNodeDatum) => {
      if (node.id === selectedId) return "#ffffff";
      if (node.dimmed) return "#475569";
      return node.color;
    },
    [selectedId],
  );

  useEffect(() => {
    const api = graphRef.current;
    if (!api || !selectedId) return;
    const node = layoutData.nodes.find((n) => n.id === selectedId);
    if (
      node &&
      typeof node.x === "number" &&
      typeof node.y === "number" &&
      typeof node.z === "number"
    ) {
      const lookAt = { x: node.x, y: node.y, z: node.z };
      api.cameraPosition({ x: node.x, y: node.y, z: node.z + 180 }, lookAt, 800);
    }
  }, [selectedId, layoutData.nodes]);

  return (
    <div
      ref={containerRef}
      className="h-[560px] w-full overflow-hidden rounded-lg border border-border bg-[#0a0c10]"
    >
      {dimensions.width > 0 && dimensions.height > 0 && (
        <ForceGraph3DLib
          ref={graphRef}
          width={dimensions.width}
          height={dimensions.height}
          graphData={layoutData}
          backgroundColor="#0a0c10"
          showNavInfo={false}
          nodeLabel={(node) => `${node.name} (${node.kind})`}
          nodeVal="val"
          nodeRelSize={4}
          nodeColor={handleNodeColor}
          nodeOpacity={0.95}
          linkColor={(link) => link.color}
          linkOpacity={0.6}
          linkWidth={(link) => (link.rel === "gates" ? 1.5 : 0.5)}
          linkDirectionalParticles={(link) => (link.rel === "gates" ? 2 : 0)}
          linkDirectionalParticleWidth={2}
          warmupTicks={100}
          cooldownTicks={50}
          onEngineStop={() => {
            if (hasZoomedRef.current) return;
            hasZoomedRef.current = true;
            graphRef.current?.zoomToFit(500, 80);
          }}
          onNodeClick={(node) => onNodeClick(node.id)}
          enableNodeDrag
        />
      )}
    </div>
  );
}
