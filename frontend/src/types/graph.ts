export interface GraphRoot {
  ticker: string;
  name: string;
  sector: string | null;
  industry: string | null;
}

export interface GraphNode {
  id: string;
  type: string;
  label: string;
  ticker: string;
  sector: string | null;
  industry: string | null;
  daily_change_percent: number | null;
  relationship_score: number;
}

export interface GraphEdge {
  [key: string]: unknown;
  id: string;
  source: string;
  target: string;
  relationship_category:
    | "STRUCTURAL"
    | "BUSINESS"
    | "SUPPLY_CHAIN"
    | "COMPETITIVE"
    | "THEMATIC"
    | "DERIVED";
  sub_type: string;
  label: string;
  description: string | null;
  structural_weight: number;
  market_attention_score: number | null;
  attention_trigger: string | null;
  trigger_summary: string | null;
  confidence_score: number;
  is_curated: boolean;
  is_verified: boolean;
}

export interface GraphResponse {
  root: GraphRoot;
  snapshot_date: string;
  depth: number;
  phase1_limitation: string | null;
  nodes: GraphNode[];
  edges: GraphEdge[];
}
