import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Background,
  Controls,
  MarkerType,
  MiniMap,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
  type Node,
  type ReactFlowInstance
} from "@xyflow/react";
import type { GraphEdge, GraphResponse } from "../../types/graph";
import { CompanyNode } from "./CompanyNode";
import {
  getRootCenteredGraphBounds,
  layoutGraphByRelationshipCategory,
  layoutGraphFlat,
  type GraphLayoutMode
} from "./graphLayout";
import {
  getEdgeOpacity,
  getEdgeWidth,
  getRelationshipColor,
  hasAttentionTrigger
} from "./graphStyles";

interface MarketGraphProps {
  graph: GraphResponse;
  selectedNodeId: string | null;
  detailPanelOpen: boolean;
  layoutMode: GraphLayoutMode;
  onNodeSelect: (nodeId: string) => void;
}

const nodeTypes = {
  company: CompanyNode
};

export function MarketGraph({
  graph,
  selectedNodeId,
  detailPanelOpen,
  layoutMode,
  onNodeSelect
}: MarketGraphProps) {
  const layoutNodes = useMemo(() => buildFlowNodes(graph, layoutMode), [graph, layoutMode]);
  const rootCenteredBounds = useMemo(
    () => getRootCenteredGraphBounds(layoutNodes),
    [layoutNodes]
  );
  const [flowInstance, setFlowInstance] = useState<ReactFlowInstance | null>(null);
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(
    layoutNodes
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    buildFlowEdges(graph.edges, layoutNodes)
  );

  useEffect(() => {
    setNodes(layoutNodes);
    setEdges(buildFlowEdges(graph.edges, layoutNodes));
  }, [graph.edges, layoutNodes, setEdges, setNodes]);

  useEffect(() => {
    setNodes((currentNodes) =>
      currentNodes.map((node) => ({
        ...node,
        selected: node.id === selectedNodeId
      }))
    );
  }, [selectedNodeId, setNodes]);

  const fitRootCenteredView = useCallback(
    (duration = 260) => {
      if (!flowInstance) {
        return;
      }

      void flowInstance.fitBounds(rootCenteredBounds, {
        padding: 0.16,
        duration
      });
    },
    [flowInstance, rootCenteredBounds]
  );

  useEffect(() => {
    if (!flowInstance) {
      return;
    }

    const animationFrame = window.requestAnimationFrame(() => {
      fitRootCenteredView(0);
    });
    return () => window.cancelAnimationFrame(animationFrame);
  }, [detailPanelOpen, fitRootCenteredView, flowInstance, graph.root.ticker, layoutMode]);

  useEffect(() => {
    function handleResize() {
      fitRootCenteredView(0);
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [fitRootCenteredView]);

  return (
    <div
      className={`absolute bottom-0 top-[250px] overflow-hidden lg:left-[300px] lg:top-32 ${
        detailPanelOpen ? "inset-x-0 lg:right-[450px]" : "inset-x-0 lg:right-0"
      }`}
    >
      <ReactFlow
        key={`${graph.root.ticker}-${detailPanelOpen ? "panel" : "full"}`}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onInit={(instance) => setFlowInstance(instance)}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => {
          if (node.type === "company") {
            if (node.id === graph.root.ticker) {
              fitRootCenteredView();
            }
            onNodeSelect(node.id);
          }
        }}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable
        panOnDrag
        panOnScroll
        zoomOnScroll
        zoomOnPinch
        zoomOnDoubleClick={false}
        minZoom={0.12}
        maxZoom={1.25}
        proOptions={{ hideAttribution: false }}
      >
        <Background color="rgba(125, 211, 252, 0.18)" gap={24} />
        <Controls
          position="bottom-left"
          className="!bottom-8 !left-6 overflow-hidden rounded-lg border border-slate-300/20 bg-slate-950/55 text-slate-100 backdrop-blur-xl"
        />
        <MiniMap
          pannable
          zoomable
          className="!bottom-5 !right-5 !h-24 !w-32 hidden overflow-hidden rounded-lg border border-slate-300/20 bg-slate-950/50 opacity-80 backdrop-blur-xl xl:block"
          nodeColor={(node) => (node.id === graph.root.ticker ? "#67e8f9" : "#94a3b8")}
          maskColor="rgba(5, 7, 17, 0.58)"
        />
      </ReactFlow>
    </div>
  );
}

function buildFlowNodes(graph: GraphResponse, layoutMode: GraphLayoutMode): Node[] {
  return layoutMode === "grouped"
    ? layoutGraphByRelationshipCategory(graph)
    : layoutGraphFlat(graph);
}

function buildFlowEdges(edges: GraphEdge[], nodes: Node[]): Edge[] {
  const nodeCenters = new Map(
    nodes.map((node) => [
      node.id,
      node.position.x + (Number(node.data?.nodeWidth) || 208) / 2
    ])
  );

  return edges.map((edge) => {
    const color = getRelationshipColor(edge.relationship_category);
    const opacity = getEdgeOpacity(edge.market_attention_score);
    const activeTrigger = hasAttentionTrigger(edge);
    const sourceCenterX = nodeCenters.get(edge.source) ?? 0;
    const targetCenterX = nodeCenters.get(edge.target) ?? 0;
    const targetIsRightOfSource = targetCenterX >= sourceCenterX;

    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: targetIsRightOfSource ? "source-right" : "source-left",
      targetHandle: targetIsRightOfSource ? "target-left" : "target-right",
      type: "smoothstep",
      animated: activeTrigger,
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
