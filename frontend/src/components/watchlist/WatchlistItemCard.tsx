import { ExternalLink } from "lucide-react";
import type { WatchlistItem } from "../../types/watchlist";
import { MetricBadge } from "../common/MetricBadge";

interface WatchlistItemCardProps {
  item: WatchlistItem;
  onOpenGraph: (ticker: string) => void;
}

export function WatchlistItemCard({ item, onOpenGraph }: WatchlistItemCardProps) {
  return (
    <article className="rounded-lg border border-white/10 bg-white/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">{item.name}</p>
          <p className="text-xs font-medium text-slate-400">
            {item.ticker} · Priority {item.priority ?? "N/A"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onOpenGraph(item.ticker)}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-slate-300 transition hover:border-cyan-200/60 hover:bg-cyan-300/12 hover:text-cyan-50"
          aria-label={`Open ${item.ticker} graph`}
          title="Open graph"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3">
        <MetricBadge label="Daily" value={item.daily_change_percent} suffix="%" />
      </div>
      {item.notes ? <p className="mt-3 text-sm leading-6 text-slate-300">{item.notes}</p> : null}
    </article>
  );
}
