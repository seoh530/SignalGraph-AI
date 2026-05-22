import type { Node } from "@xyflow/react";
import type { GraphEdge, GraphNode, GraphResponse, RelationshipCategory } from "../../types/graph";
import type { CompanyNodeData } from "./CompanyNode";

export type GraphLayoutMode = "grouped" | "flat";

export interface NodeRelationshipContext {
  visualGroup: RelationshipCategory | "ROOT";
  groupLabel: string;
  groupDescription: string;
  relationshipCategory: RelationshipCategory | null;
  subType: string | null;
  importanceScore: number;
  importanceTier: CompanyNodeData["importanceTier"];
}

export const CATEGORY_META: Record<
  RelationshipCategory,
  { label: string; description: string }
> = {
  STRUCTURAL: {
    label: "Structural",
    description: "ownership, investment, acquisition"
  },
  SUPPLY_CHAIN: {
    label: "Supply Chain",
    description: "suppliers, foundry partners, equipment, technology dependencies"
  },
  BUSINESS: {
    label: "Business",
    description: "customers, commercial partners, platform demand"
  },
  COMPETITIVE: {
    label: "Competitive",
    description: "peers, product competitors, segment overlap"
  },
  THEMATIC: {
    label: "Thematic",
    description: "shared themes, macro exposure, sector linkage"
  },
  DERIVED: {
    label: "Derived Signals",
    description: "weaker AI/news/event-derived links"
  }
};

export const COMPANY_NODE_DIMENSIONS: Record<
  CompanyNodeData["importanceTier"],
  { width: number; height: number }
> = {
  root: { width: 256, height: 132 },
  major: { width: 240, height: 124 },
  strong: { width: 224, height: 112 },
  standard: { width: 208, height: 102 },
  compact: { width: 176, height: 88 }
};

const LEFT_BRANCH_CATEGORIES: RelationshipCategory[] = [
  "STRUCTURAL",
  "SUPPLY_CHAIN",
  "COMPETITIVE"
];

const RIGHT_BRANCH_CATEGORIES: RelationshipCategory[] = [
  "BUSINESS",
  "THEMATIC",
  "DERIVED"
];

const CATEGORY_ORDER = [...LEFT_BRANCH_CATEGORIES, ...RIGHT_BRANCH_CATEGORIES];
const BRANCH_DISTANCE = 400;
const BRANCH_COLUMN_GAP = 270;
const BRANCH_ROW_GAP = 166;
const BRANCH_GROUP_GAP = 94;
const BRANCH_ROWS_PER_COLUMN = 5;

export function layoutGraphByRelationshipCategory(
  graph: GraphResponse
): Node<CompanyNodeData>[] {
  const rootTicker = graph.root.ticker;
  const nodesByCategory = new Map<RelationshipCategory, GraphNode[]>();
  for (const category of CATEGORY_ORDER) {
    nodesByCategory.set(category, []);
  }

  for (const node of graph.nodes) {
    if (node.ticker === rootTicker) {
      continue;
    }
    const context = getNodeRelationshipContext(graph, node.id);
    const category = context.relationshipCategory ?? "DERIVED";
    nodesByCategory.get(category)?.push(node);
  }

  const flowNodes: Node<CompanyNodeData>[] = [
    buildCompanyNode(
      graph.nodes.find((node) => node.ticker === rootTicker) ?? graph.nodes[0],
      { x: 0, y: 0 },
      {
        visualGroup: "ROOT",
        groupLabel: "Root",
        groupDescription: "selected root company",
        relationshipCategory: null,
        subType: null,
        importanceScore: 1,
        importanceTier: "root"
      },
      true
    )
  ].filter(Boolean) as Node<CompanyNodeData>[];

  flowNodes.push(...buildSideBranchNodes(graph, nodesByCategory, LEFT_BRANCH_CATEGORIES, -1));
  flowNodes.push(...buildSideBranchNodes(graph, nodesByCategory, RIGHT_BRANCH_CATEGORIES, 1));

  return flowNodes;
}

export function layoutGraphFlat(graph: GraphResponse): Node<CompanyNodeData>[] {
  const rootTicker = graph.root.ticker;
  const neighbors = graph.nodes.filter((node) => node.ticker !== rootTicker);
  const radius = Math.max(300, neighbors.length * 28);

  return graph.nodes.map((node) => {
    const isRoot = node.ticker === rootTicker;
    const neighborIndex = Math.max(
      0,
      neighbors.findIndex((neighbor) => neighbor.ticker === node.ticker)
    );
    const angle = (2 * Math.PI * neighborIndex) / Math.max(neighbors.length, 1);
    const context = getNodeRelationshipContext(graph, node.id);

    return buildCompanyNode(
      node,
      isRoot
        ? { x: 0, y: 0 }
        : {
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius
          },
      context,
      isRoot
    );
  });
}

export function getNodeRelationshipContext(
  graph: GraphResponse,
  nodeId: string
): NodeRelationshipContext {
  if (nodeId === graph.root.ticker) {
    return {
      visualGroup: "ROOT",
      groupLabel: "Root",
      groupDescription: "selected root company",
      relationshipCategory: null,
      subType: null,
      importanceScore: 1,
      importanceTier: "root"
    };
  }

  const strongestEdge = findStrongestEdgeForNode(graph, nodeId);
  const category = strongestEdge?.relationship_category ?? "DERIVED";
  const meta = CATEGORY_META[category];

  return {
    visualGroup: category,
    groupLabel: meta.label,
    groupDescription: meta.description,
    relationshipCategory: strongestEdge?.relationship_category ?? null,
    subType: strongestEdge?.sub_type ?? null,
    importanceScore: relationshipImportance(strongestEdge),
    importanceTier: importanceTier(relationshipImportance(strongestEdge))
  };
}

function findStrongestEdgeForNode(
  graph: GraphResponse,
  nodeId: string
): GraphEdge | undefined {
  const directRootEdges = graph.edges.filter(
    (edge) =>
      (edge.source === graph.root.ticker && edge.target === nodeId) ||
      (edge.target === graph.root.ticker && edge.source === nodeId)
  );
  const candidateEdges = directRootEdges.length
    ? directRootEdges
    : graph.edges.filter((edge) => edge.source === nodeId || edge.target === nodeId);

  return [...candidateEdges].sort(compareEdgesByVisualPriority)[0];
}

function compareEdgesByVisualPriority(left: GraphEdge, right: GraphEdge): number {
  if (right.structural_weight !== left.structural_weight) {
    return right.structural_weight - left.structural_weight;
  }
  return (right.market_attention_score ?? 0) - (left.market_attention_score ?? 0);
}

function buildCompanyNode(
  node: GraphNode | undefined,
  center: { x: number; y: number },
  context: NodeRelationshipContext,
  isRoot: boolean
): Node<CompanyNodeData> {
  if (!node) {
    throw new Error("Graph node is required for layout");
  }

  return {
    id: node.id,
    type: "company",
    position: centerToNodePosition(center, context.importanceTier),
    data: {
      label: node.label,
      ticker: node.ticker,
      sector: node.sector,
      industry: node.industry,
      dailyChangePercent: node.daily_change_percent,
      relationshipScore: node.relationship_score,
      isRoot,
      visualGroup: context.visualGroup,
      groupLabel: context.groupLabel,
      relationshipCategory: context.relationshipCategory,
      subType: context.subType,
      importanceScore: context.importanceScore,
      importanceTier: context.importanceTier,
      nodeWidth: COMPANY_NODE_DIMENSIONS[context.importanceTier].width,
      nodeHeight: COMPANY_NODE_DIMENSIONS[context.importanceTier].height
    }
  };
}

export function getRootCenteredGraphBounds(
  nodes: Node[]
): { x: number; y: number; width: number; height: number } {
  let maxX = COMPANY_NODE_DIMENSIONS.root.width;
  let maxY = COMPANY_NODE_DIMENSIONS.root.height * 1.5;

  for (const node of nodes) {
    if (node.type !== "company") {
      continue;
    }

    const nodeWidth = Number(node.data?.nodeWidth) || COMPANY_NODE_DIMENSIONS.standard.width;
    const nodeHeight =
      Number(node.data?.nodeHeight) || COMPANY_NODE_DIMENSIONS.standard.height;
    const left = node.position.x;
    const right = node.position.x + nodeWidth;
    const top = node.position.y;
    const bottom = node.position.y + nodeHeight;

    maxX = Math.max(maxX, Math.abs(left), Math.abs(right));
    maxY = Math.max(maxY, Math.abs(top), Math.abs(bottom));
  }

  return {
    x: -maxX,
    y: -maxY,
    width: maxX * 2,
    height: maxY * 2
  };
}

function buildSideBranchNodes(
  graph: GraphResponse,
  nodesByCategory: Map<RelationshipCategory, GraphNode[]>,
  categories: RelationshipCategory[],
  side: -1 | 1
): Node<CompanyNodeData>[] {
  const categoryGroups = categories
    .map((category) => ({
      category,
      nodes: [...(nodesByCategory.get(category) ?? [])].sort((left, right) =>
        compareNodesByImportance(graph, left, right)
      )
    }))
    .filter((group) => group.nodes.length > 0);

  const heights = categoryGroups.map((group) => groupHeight(group.nodes.length));
  const totalHeight =
    heights.reduce((height, nextHeight) => height + nextHeight, 0) +
    Math.max(0, categoryGroups.length - 1) * BRANCH_GROUP_GAP;
  let groupTop = -totalHeight / 2;
  const nodes: Node<CompanyNodeData>[] = [];

  categoryGroups.forEach((group, groupIndex) => {
    const rows = rowsForGroup(group.nodes.length);
    group.nodes.forEach((node, index) => {
      const row = index % rows;
      const column = Math.floor(index / rows);
      const context = getNodeRelationshipContext(graph, node.id);
      const middleRow = (rows - 1) / 2;
      const rowDistance = Math.abs(row - middleRow);
      const fanDistance = rowDistance * 62;
      const importanceDistance = (1 - context.importanceScore) * 120;
      const staggerDistance = row % 2 === 0 ? 0 : 44;
      const verticalJitter =
        ((index * 29 + groupIndex * 17) % 3) * 18 - (rows > 1 ? 18 : 0);
      nodes.push(
        buildCompanyNode(
          node,
          {
            x:
              side *
              (BRANCH_DISTANCE +
                column * BRANCH_COLUMN_GAP +
                fanDistance +
                importanceDistance +
                staggerDistance),
            y:
              groupTop +
              COMPANY_NODE_DIMENSIONS.standard.height / 2 +
              row * BRANCH_ROW_GAP +
              verticalJitter
          },
          context,
          false
        )
      );
    });

    groupTop += heights[groupIndex] + BRANCH_GROUP_GAP;
  });

  return nodes;
}

function rowsForGroup(total: number): number {
  return Math.min(total, BRANCH_ROWS_PER_COLUMN);
}

function groupHeight(total: number): number {
  return (
    COMPANY_NODE_DIMENSIONS.major.height +
    Math.max(0, rowsForGroup(total) - 1) * BRANCH_ROW_GAP
  );
}

function centerToNodePosition(
  center: { x: number; y: number },
  tier: CompanyNodeData["importanceTier"]
): {
  x: number;
  y: number;
} {
  const dimensions = COMPANY_NODE_DIMENSIONS[tier];
  return {
    x: center.x - dimensions.width / 2,
    y: center.y - dimensions.height / 2
  };
}

function compareNodesByImportance(
  graph: GraphResponse,
  left: GraphNode,
  right: GraphNode
): number {
  const scoreDifference =
    getNodeRelationshipContext(graph, right.id).importanceScore -
    getNodeRelationshipContext(graph, left.id).importanceScore;
  if (scoreDifference !== 0) {
    return scoreDifference;
  }
  return left.ticker.localeCompare(right.ticker);
}

function relationshipImportance(edge: GraphEdge | undefined): number {
  if (!edge) {
    return 0.25;
  }

  const attention = edge.market_attention_score ?? 0;
  return Math.min(1, edge.structural_weight * 0.78 + attention * 0.22);
}

function importanceTier(score: number): CompanyNodeData["importanceTier"] {
  if (score >= 0.82) {
    return "major";
  }
  if (score >= 0.64) {
    return "strong";
  }
  if (score >= 0.42) {
    return "standard";
  }
  return "compact";
}
