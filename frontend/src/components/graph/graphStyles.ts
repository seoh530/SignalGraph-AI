import type { GraphEdge } from "../../types/graph";

export function getRelationshipColor(
  category: GraphEdge["relationship_category"]
): string {
  const colors: Record<GraphEdge["relationship_category"], string> = {
    STRUCTURAL: "#7c3aed",
    BUSINESS: "#2563eb",
    SUPPLY_CHAIN: "#f97316",
    COMPETITIVE: "#dc2626",
    THEMATIC: "#16a34a",
    DERIVED: "#64748b"
  };
  return colors[category] ?? colors.DERIVED;
}

export function getEdgeWidth(structuralWeight: number): number {
  return 1.5 + Math.max(0, Math.min(1, structuralWeight)) * 4;
}

export function getEdgeOpacity(marketAttentionScore: number | null): number {
  if (marketAttentionScore === null) {
    return 0.35;
  }
  return 0.35 + Math.max(0, Math.min(1, marketAttentionScore)) * 0.65;
}

export function hasAttentionTrigger(edge: GraphEdge): boolean {
  return Boolean(edge.attention_trigger && edge.attention_trigger !== "none");
}
