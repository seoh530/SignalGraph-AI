import { Info } from "lucide-react";
import type { GraphEdge, GraphNode, GraphResponse } from "../../types/graph";
import { MetricBadge } from "../common/MetricBadge";
import { getRelationshipColor, hasAttentionTrigger } from "./graphStyles";

interface CompanyDetailPanelProps {
  graph: GraphResponse | null;
  selectedNode: GraphNode | null;
}

export function CompanyDetailPanel({
  graph,
  selectedNode
}: CompanyDetailPanelProps) {
  if (!selectedNode || !graph) {
    return (
      <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-700">
            <Info className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-ink">Company Details</h2>
            <p className="mt-2 text-sm leading-6 text-graphite">
              Select a company node to inspect connected relationships,
              structural weight, market attention, and mock trigger context.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  const connectedEdges = graph.edges.filter(
    (edge) => edge.source === selectedNode.id || edge.target === selectedNode.id
  );

  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="border-b border-slate-100 pb-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
          Selected Company
        </p>
        <h2 className="mt-1 text-xl font-semibold text-ink">{selectedNode.label}</h2>
        <p className="text-sm font-medium text-slate-500">{selectedNode.ticker}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <MetricBadge
            label="Daily"
            value={selectedNode.daily_change_percent}
            suffix="%"
          />
          <MetricBadge
            label="Score"
            value={selectedNode.relationship_score}
          />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Sector
            </dt>
            <dd className="mt-1 text-ink">{selectedNode.sector ?? "N/A"}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Industry
            </dt>
            <dd className="mt-1 text-ink">{selectedNode.industry ?? "N/A"}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-ink">Connected Edges</h3>
          <span className="rounded-md bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
            {connectedEdges.length}
          </span>
        </div>
        <div className="mt-3 space-y-3">
          {connectedEdges.length > 0 ? (
            connectedEdges.map((edge) => (
              <RelationshipCard key={edge.id} edge={edge} selectedTicker={selectedNode.id} />
            ))
          ) : (
            <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-600">
              No connected relationships are available for this company.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

function RelationshipCard({
  edge,
  selectedTicker
}: {
  edge: GraphEdge;
  selectedTicker: string;
}) {
  const counterparty = edge.source === selectedTicker ? edge.target : edge.source;
  const activeTrigger = hasAttentionTrigger(edge);

  return (
    <article className="rounded-lg border border-slate-200 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink">
            {edge.label} <span className="text-slate-400">with</span> {counterparty}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {edge.source} → {edge.target}
          </p>
        </div>
        <span
          className="rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white"
          style={{ backgroundColor: getRelationshipColor(edge.relationship_category) }}
        >
          {edge.relationship_category}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <MetricRow label="Sub type" value={edge.sub_type.replace(/_/g, " ")} />
        <MetricRow label="Structural" value={edge.structural_weight.toFixed(2)} />
        <MetricRow
          label="Attention"
          value={
            edge.market_attention_score === null
              ? "N/A"
              : edge.market_attention_score.toFixed(2)
          }
        />
        <MetricRow label="Trigger" value={edge.attention_trigger ?? "none"} />
      </dl>
      {activeTrigger && edge.trigger_summary ? (
        <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-2 text-xs leading-5 text-amber-900">
          {edge.trigger_summary}
        </p>
      ) : null}
    </article>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 px-2 py-1.5">
      <dt className="font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
      <dd className="mt-0.5 capitalize text-slate-800">{value}</dd>
    </div>
  );
}
