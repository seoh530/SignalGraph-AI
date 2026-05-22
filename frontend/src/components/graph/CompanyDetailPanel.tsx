import type { ReactNode } from "react";
import { Activity, FileText, Info, Newspaper, X } from "lucide-react";
import type { GraphEdge, GraphNode, GraphResponse } from "../../types/graph";
import { MetricBadge } from "../common/MetricBadge";
import { getNodeRelationshipContext } from "./graphLayout";
import { getRelationshipColor, hasAttentionTrigger } from "./graphStyles";

interface CompanyDetailPanelProps {
  graph: GraphResponse | null;
  selectedNode: GraphNode | null;
  onClose?: () => void;
}

export function CompanyDetailPanel({
  graph,
  selectedNode,
  onClose
}: CompanyDetailPanelProps) {
  if (!selectedNode || !graph) {
    return (
      <aside className="glass-panel rounded-lg p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-cyan-300/10 p-2 text-cyan-200">
            <Info className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">Company Details</h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Select a company node to inspect company context, root-company
              links, market attention, and related news signals.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  const connectedEdges = graph.edges.filter(
    (edge) => edge.source === selectedNode.id || edge.target === selectedNode.id
  );
  const rootTicker = graph.root.ticker;
  const rootEdges = connectedEdges.filter(
    (edge) => edge.source === rootTicker || edge.target === rootTicker
  );
  const newsEdges = [...connectedEdges]
    .filter(
      (edge) =>
        hasAttentionTrigger(edge) ||
        edge.trigger_summary ||
        (edge.news_count ?? 0) > 0 ||
        (edge.market_attention_score ?? 0) >= 0.65
    )
    .sort((left, right) => {
      const rightScore = right.market_attention_score ?? -1;
      const leftScore = left.market_attention_score ?? -1;
      return rightScore - leftScore;
    });
  const selectedIsRoot = selectedNode.id === rootTicker;
  const visualContext = getNodeRelationshipContext(graph, selectedNode.id);

  return (
    <aside className="glass-panel max-h-[calc(100vh-9rem)] overflow-y-auto rounded-lg p-5">
      <div className="border-b border-white/10 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-cyan-200">
              Selected Company
            </p>
            <h2 className="mt-1 text-xl font-semibold text-white">{selectedNode.label}</h2>
            <p className="text-sm font-medium text-slate-400">{selectedNode.ticker}</p>
          </div>
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 bg-white/5 text-slate-300 transition hover:border-cyan-200/40 hover:bg-cyan-300/12 hover:text-white"
              aria-label="Close company details"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {selectedNode.description ? (
          <p className="mt-3 text-sm leading-6 text-slate-300">
            {selectedNode.description}
          </p>
        ) : null}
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
          <MetricBadge
            label="5D"
            value={selectedNode.five_day_change_percent}
            suffix="%"
          />
          <MetricBadge
            label="30D"
            value={selectedNode.thirty_day_change_percent}
            suffix="%"
          />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Sector
            </dt>
            <dd className="mt-1 text-white">{selectedNode.sector ?? "N/A"}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Industry
            </dt>
            <dd className="mt-1 text-white">{selectedNode.industry ?? "N/A"}</dd>
          </div>
        </dl>
        <dl className="mt-3 grid grid-cols-1 gap-3 text-sm">
          <div className="rounded-md border border-white/10 bg-white/5 p-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Group
            </dt>
            <dd className="mt-1 text-white">{visualContext.groupLabel}</dd>
            <dd className="mt-1 text-xs leading-5 text-slate-400">
              {visualContext.groupDescription}
            </dd>
          </div>
          {!selectedIsRoot ? (
            <div className="grid grid-cols-2 gap-3">
              <MetricRow
                label="Category"
                value={visualContext.relationshipCategory ?? "N/A"}
              />
              <MetricRow
                label="Sub type"
                value={visualContext.subType?.replace(/_/g, " ") ?? "N/A"}
              />
            </div>
          ) : null}
        </dl>
      </div>

      <section className="mt-5 border-b border-white/10 pb-5">
        <SectionHeader
          icon={<Activity className="h-4 w-4" aria-hidden="true" />}
          title={selectedIsRoot ? "Root Overview" : `Relationship to ${rootTicker}`}
          count={rootEdges.length}
        />
        <div className="mt-3 space-y-3">
          {selectedIsRoot ? (
            <p className="rounded-md border border-cyan-200/20 bg-cyan-200/10 p-3 text-sm leading-6 text-cyan-50">
              {selectedNode.label} is the root company for this graph. The strongest
              connected edges below show supplier, customer, competitor, and derived
              market-context links around the root.
            </p>
          ) : rootEdges.length > 0 ? (
            rootEdges.map((edge) => (
              <RootRelationshipCard
                key={edge.id}
                edge={edge}
                selectedTicker={selectedNode.id}
                rootTicker={rootTicker}
              />
            ))
          ) : (
            <p className="rounded-md border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
              No direct root-company relationship is available in this graph depth.
            </p>
          )}
        </div>
      </section>

      <section className="mt-5 border-b border-white/10 pb-5">
        <SectionHeader
          icon={<Newspaper className="h-4 w-4" aria-hidden="true" />}
          title="News & Attention"
          count={newsEdges.length}
        />
        <div className="mt-3 space-y-3">
          {newsEdges.length > 0 ? (
            newsEdges.map((edge) => (
              <NewsSignalCard
                key={edge.id}
                edge={edge}
                selectedTicker={selectedNode.id}
                rootTicker={rootTicker}
              />
            ))
          ) : (
            <p className="rounded-md border border-white/10 bg-white/5 p-3 text-sm leading-6 text-slate-300">
              No active news-triggered attention signal is attached to this company
              for the selected snapshot.
            </p>
          )}
        </div>
      </section>

      <div className="mt-5">
        <SectionHeader
          icon={<FileText className="h-4 w-4" aria-hidden="true" />}
          title="Connected Relationships"
          count={connectedEdges.length}
        />
        <div className="mt-3 space-y-3">
          {connectedEdges.length > 0 ? (
            connectedEdges.map((edge) => (
              <RelationshipCard key={edge.id} edge={edge} selectedTicker={selectedNode.id} />
            ))
          ) : (
            <p className="rounded-md border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
              No connected relationships are available for this company.
            </p>
          )}
        </div>
      </div>
    </aside>
  );
}

function SectionHeader({
  icon,
  title,
  count
}: {
  icon: ReactNode;
  title: string;
  count: number;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <span className="text-cyan-200">{icon}</span>
        <h3>{title}</h3>
      </div>
      <span className="rounded-md border border-white/10 bg-white/10 px-2 py-1 text-xs font-semibold text-slate-300">
        {count}
      </span>
    </div>
  );
}

function RootRelationshipCard({
  edge,
  selectedTicker,
  rootTicker
}: {
  edge: GraphEdge;
  selectedTicker: string;
  rootTicker: string;
}) {
  const selectedIsSource = edge.source === selectedTicker;
  const directionLabel = selectedIsSource
    ? `${selectedTicker} influences ${rootTicker}`
    : `${rootTicker} influences ${selectedTicker}`;

  return (
    <article className="rounded-lg border border-cyan-200/20 bg-cyan-200/10 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-cyan-50">{edge.label}</p>
          <p className="mt-1 text-xs font-medium text-cyan-200">{directionLabel}</p>
        </div>
        <RelationshipPill edge={edge} />
      </div>
      {edge.description ? (
        <p className="mt-3 text-sm leading-6 text-slate-200">{edge.description}</p>
      ) : null}
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <MetricRow label="Strength" value={edge.structural_weight.toFixed(2)} />
        <MetricRow label="Confidence" value={edge.confidence_score.toFixed(2)} />
        <MetricRow
          label="Attention"
          value={formatNullableNumber(edge.market_attention_score)}
        />
        <MetricRow label="Co-move" value={formatNullableNumber(edge.co_movement_score)} />
      </dl>
    </article>
  );
}

function NewsSignalCard({
  edge,
  selectedTicker,
  rootTicker
}: {
  edge: GraphEdge;
  selectedTicker: string;
  rootTicker: string;
}) {
  const counterparty = edge.source === selectedTicker ? edge.target : edge.source;
  const title = edge.attention_trigger
    ? edge.attention_trigger.replace(/_/g, " ")
    : "market attention signal";
  const isRootRelated = edge.source === rootTicker || edge.target === rootTicker;

  return (
    <article className="rounded-lg border border-amber-200/30 bg-amber-300/10 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold capitalize text-amber-50">{title}</p>
          <p className="mt-1 text-xs font-medium text-amber-200">
            {selectedTicker} · {counterparty}
            {isRootRelated ? " · root-linked" : ""}
          </p>
        </div>
        <span className="rounded-md border border-amber-100/20 bg-amber-100/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-100">
          {edge.news_count ?? 0} news
        </span>
      </div>
      <p className="mt-3 text-sm leading-6 text-amber-50">
        {edge.trigger_summary ??
          `${edge.label} is showing elevated market attention in the seeded snapshot.`}
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <MetricRow
          label="Attention"
          value={formatNullableNumber(edge.market_attention_score)}
        />
        <MetricRow label="Events" value={String(edge.event_count ?? 0)} />
      </dl>
    </article>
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
    <article className="rounded-lg border border-white/10 bg-white/5 p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">
            {edge.label} <span className="text-slate-500">with</span> {counterparty}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-400">
            {edge.source} → {edge.target}
          </p>
        </div>
        <RelationshipPill edge={edge} />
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
        <p className="mt-3 rounded-md border border-amber-200/30 bg-amber-300/10 p-2 text-xs leading-5 text-amber-100">
          {edge.trigger_summary}
        </p>
      ) : null}
    </article>
  );
}

function RelationshipPill({ edge }: { edge: GraphEdge }) {
  return (
    <span
      className="rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white"
      style={{ backgroundColor: getRelationshipColor(edge.relationship_category) }}
    >
      {edge.relationship_category}
    </span>
  );
}

function MetricRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-slate-950/30 px-2 py-1.5">
      <dt className="font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 capitalize text-slate-100">{value}</dd>
    </div>
  );
}

function formatNullableNumber(value: number | null): string {
  return value === null ? "N/A" : value.toFixed(2);
}
