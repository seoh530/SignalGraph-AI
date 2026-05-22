import { ArrowRight } from "lucide-react";
import type { TopMover } from "../../types/market";
import { MetricBadge } from "../common/MetricBadge";

interface TopMoversTableProps {
  movers: TopMover[];
  onOpenTicker: (ticker: string) => void;
}

export function TopMoversTable({ movers, onOpenTicker }: TopMoversTableProps) {
  return (
    <section className="glass-panel rounded-lg p-5">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">Related Movers</h2>
          <p className="mt-1 text-sm text-slate-400">
            Sorted by absolute daily market movement
          </p>
        </div>
        {movers[0]?.snapshot_date ? (
          <span className="text-xs font-semibold text-slate-400">
            {movers[0].snapshot_date}
          </span>
        ) : null}
      </div>

      {movers.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-y-2 text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th className="px-3 py-1">Company</th>
                <th className="px-3 py-1">Daily</th>
                <th className="px-3 py-1">5-Day</th>
                <th className="px-3 py-1">30-Day</th>
                <th className="px-3 py-1">Volume</th>
                <th className="px-3 py-1 text-right">Graph</th>
              </tr>
            </thead>
            <tbody>
              {movers.map((mover) => (
                <tr key={mover.ticker} className="bg-white/5">
                  <td className="rounded-l-lg px-3 py-3">
                    <p className="font-semibold text-white">{mover.ticker}</p>
                    <p className="text-xs text-slate-400">{mover.name}</p>
                  </td>
                  <td className="px-3 py-3">
                    <MetricBadge label="" value={mover.daily_change_percent} suffix="%" />
                  </td>
                  <td className="px-3 py-3 text-slate-200">
                    {formatPercent(mover.five_day_change_percent)}
                  </td>
                  <td className="px-3 py-3 text-slate-200">
                    {formatPercent(mover.thirty_day_change_percent)}
                  </td>
                  <td className="px-3 py-3 text-slate-200">
                    {formatPercent(mover.volume_change_percent)}
                  </td>
                  <td className="rounded-r-lg px-3 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenTicker(mover.ticker)}
                      className="inline-flex h-8 items-center gap-2 rounded-md border border-white/10 px-2.5 text-xs font-semibold text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-300/12"
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-4 rounded-md border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
          No market snapshots are available in the seeded dataset.
        </p>
      )}
    </section>
  );
}

function formatPercent(value: number | null): string {
  if (typeof value !== "number") {
    return "N/A";
  }
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}
