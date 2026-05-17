import { useMemo } from "react";
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  type Edge,
  type Node
} from "@xyflow/react";
import type { GraphEdge, GraphNode, GraphResponse } from "../../types/graph";
import { CompanyNode, type CompanyNodeData } from "./CompanyNode";
import {
  getEdgeOpacity,
  getEdgeWidth,
  getRelationshipColor,
  hasAttentionTrigger
} from "./graphStyles";

interface MarketGraphProps {
  graph: GraphResponse;
  selectedNodeId: string | null;
  onNodeSelect: (nodeId: string) => void;
}

const nodeTypes = {
  company: CompanyNode
};

export function MarketGraph({
  graph,
  selectedNodeId,
  onNodeSelect
}: MarketGraphProps) {
  const flowNodes = useMemo(() => buildFlowNodes(graph.nodes, graph.root.ticker), [graph]);
  const flowEdges = useMemo(() => buildFlowEdges(graph.edges), [graph]);

  return (
    <div className="h-[690px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
      <ReactFlow
        nodes={flowNodes.map((node) => ({
          ...node,
          selected: node.id === selectedNodeId
        }))}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => onNodeSelect(node.id)}
        fitView
        fitViewOptions={{ padding: 0.18 }}
        minZoom={0.35}
        maxZoom={1.6}
      >
        <Background color="#e2e8f0" gap={22} />
        <Controls position="bottom-left" />
        <MiniMap
          pannable
          zoomable
          nodeColor={(node) => (node.id === graph.root.ticker ? "#2563eb" : "#94a3b8")}
          maskColor="rgba(241, 245, 249, 0.72)"
        />
      </ReactFlow>
    </div>
  );
}

function buildFlowNodes(nodes: GraphNode[], rootTicker: string): Node<CompanyNodeData>[] {
  const root = nodes.find((node) => node.ticker === rootTicker);
  const neighbors = nodes.filter((node) => node.ticker !== rootTicker);
  const radius = Math.max(260, neighbors.length * 25);

  const positioned = nodes.map((node, index) => {
    const isRoot = node.ticker === rootTicker;
    const neighborIndex = Math.max(
      0,
      neighbors.findIndex((neighbor) => neighbor.ticker === node.ticker)
    );
    const angle = (2 * Math.PI * neighborIndex) / Math.max(neighbors.length, 1);

    return {
      id: node.id,
      type: "company",
      position: isRoot
        ? { x: 0, y: 0 }
        : {
            x: Math.cos(angle) * radius + 40,
            y: Math.sin(angle) * radius + 40
          },
      data: {
        label: node.label,
        ticker: node.ticker,
        sector: node.sector,
        industry: node.industry,
        dailyChangePercent: node.daily_change_percent,
        relationshipScore: node.relationship_score,
        isRoot
      }
    };
  });

  if (!root && nodes.length > 0) {
    positioned[0].position = { x: 0, y: 0 };
  }

  return positioned;
}

function buildFlowEdges(edges: GraphEdge[]): Edge[] {
  return edges.map((edge) => {
    const color = getRelationshipColor(edge.relationship_category);
    const opacity = getEdgeOpacity(edge.market_attention_score);
    const activeTrigger = hasAttentionTrigger(edge);

    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: "smoothstep",
      animated: activeTrigger,
      label: edge.label,
      labelBgPadding: [8, 4],
      labelBgBorderRadius: 6,
      labelBgStyle: { fill: "#ffffff", fillOpacity: 0.88 },
      labelStyle: {
        fill: "#334155",
        fontSize: 11,
        fontWeight: 700
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color
      },
      style: {
        stroke: color,
        strokeOpacity: opacity,
        strokeWidth: getEdgeWidth(edge.structural_weight)
      },
      data: edge
    };
  });
}
