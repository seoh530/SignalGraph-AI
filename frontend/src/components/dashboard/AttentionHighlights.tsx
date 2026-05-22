import { Activity } from "lucide-react";
import type { WatchlistItem } from "../../types/watchlist";

interface AttentionHighlightsProps {
  items: WatchlistItem[];
}

export function AttentionHighlights({ items }: AttentionHighlightsProps) {
  const highlights = items.filter((item) => item.attention_summary).slice(0, 5);

  return (
    <section className="glass-panel rounded-lg p-5">
      <div className="flex items-center gap-3">
        <span className="rounded-lg bg-amber-300/10 p-2 text-amber-200">
          <Activity className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-base font-semibold text-white">Attention Highlights</h2>
          <p className="text-sm text-slate-400">Relationship activity from seeded data</p>
        </div>
      </div>

      {highlights.length > 0 ? (
        <div className="mt-4 grid gap-3">
          {highlights.map((item) => (
            <div
              key={item.ticker}
              className="rounded-lg border border-amber-200/20 bg-amber-300/10 p-3"
            >
              <p className="text-sm font-semibold text-amber-50">
                {item.ticker} · {item.name}
              </p>
              <p className="mt-1 text-sm capitalize text-amber-100">
                {item.attention_summary}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-md border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
          No elevated relationship activity is attached to the current watchlist.
        </p>
      )}
    </section>
  );
}
