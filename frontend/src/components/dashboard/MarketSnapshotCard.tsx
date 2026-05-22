import type { MarketSnapshot } from "../../types/market";
import { MetricBadge } from "../common/MetricBadge";

interface MarketSnapshotCardProps {
  snapshot: MarketSnapshot;
  onOpenTicker: (ticker: string) => void;
}

export function MarketSnapshotCard({
  snapshot,
  onOpenTicker
}: MarketSnapshotCardProps) {
  return (
    <button
      type="button"
      onClick={() => onOpenTicker(snapshot.ticker)}
      className="rounded-lg border border-white/10 bg-white/5 p-4 text-left transition hover:border-cyan-200/40 hover:bg-cyan-300/10"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{snapshot.name}</p>
          <p className="mt-1 text-xs font-medium text-slate-400">
            {snapshot.ticker} · {snapshot.industry ?? "Industry N/A"}
          </p>
        </div>
        <MetricBadge label="Daily" value={snapshot.daily_change_percent} suffix="%" />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
        <MetricCell label="5D" value={snapshot.five_day_change_percent} />
        <MetricCell label="30D" value={snapshot.thirty_day_change_percent} />
        <MetricCell label="Volume" value={snapshot.volume_change_percent} />
      </div>
    </button>
  );
}

function MetricCell({ label, value }: { label: string; value: number | null }) {
  return (
    <div className="rounded-md border border-white/10 bg-slate-950/30 px-2 py-2">
      <p className="font-semibold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 font-semibold text-slate-100">{formatPercent(value)}</p>
    </div>
  );
}

function formatPercent(value: number | null): string {
  if (typeof value !== "number") {
    return "N/A";
  }
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}
