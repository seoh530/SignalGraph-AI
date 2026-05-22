import { ArrowRight, ListChecks } from "lucide-react";
import type { WatchlistItem } from "../../types/watchlist";
import { MetricBadge } from "../common/MetricBadge";

interface WatchlistSummaryProps {
  items: WatchlistItem[];
  onOpenTicker: (ticker: string) => void;
  onOpenWatchlist: () => void;
}

export function WatchlistSummary({
  items,
  onOpenTicker,
  onOpenWatchlist
}: WatchlistSummaryProps) {
  const visibleItems = items.slice(0, 4);

  return (
    <section className="glass-panel rounded-lg p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-cyan-300/10 p-2 text-cyan-200">
            <ListChecks className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-white">Watchlist Activity</h2>
            <p className="text-sm text-slate-400">{items.length} tracked companies</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenWatchlist}
          className="inline-flex h-9 items-center gap-2 rounded-md border border-cyan-200/30 px-3 text-sm font-semibold text-cyan-100 transition hover:border-cyan-200/70 hover:bg-cyan-300/14"
        >
          Manage
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {visibleItems.length > 0 ? (
        <div className="mt-4 grid gap-3">
          {visibleItems.map((item) => (
            <button
              key={item.ticker}
              type="button"
              onClick={() => onOpenTicker(item.ticker)}
              className="rounded-lg border border-white/10 bg-white/5 p-3 text-left transition hover:border-cyan-200/40 hover:bg-cyan-300/10"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                  <p className="text-xs font-medium text-slate-400">
                    {item.ticker} · Priority {item.priority ?? "N/A"}
                  </p>
                </div>
                <MetricBadge label="Daily" value={item.daily_change_percent} suffix="%" />
              </div>
              {item.attention_summary ? (
                <p className="mt-2 text-xs capitalize text-cyan-100">
                  {item.attention_summary}
                </p>
              ) : null}
            </button>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-md border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
          No watchlist companies yet. Add seeded tickers from the Watchlist page.
        </p>
      )}
    </section>
  );
}
