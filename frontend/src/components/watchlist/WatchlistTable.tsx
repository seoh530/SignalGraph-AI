import { Edit3, ExternalLink, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import type { WatchlistItem } from "../../types/watchlist";
import { MetricBadge } from "../common/MetricBadge";

interface WatchlistTableProps {
  items: WatchlistItem[];
  editingTicker: string | null;
  editPriority: string;
  editNotes: string;
  isSaving: boolean;
  onEditStart: (item: WatchlistItem) => void;
  onEditCancel: () => void;
  onEditPriorityChange: (value: string) => void;
  onEditNotesChange: (value: string) => void;
  onEditSave: (ticker: string) => void;
  onRemove: (ticker: string) => void;
  onOpenGraph: (ticker: string) => void;
}

export function WatchlistTable({
  items,
  editingTicker,
  editPriority,
  editNotes,
  isSaving,
  onEditStart,
  onEditCancel,
  onEditPriorityChange,
  onEditNotesChange,
  onEditSave,
  onRemove,
  onOpenGraph
}: WatchlistTableProps) {
  if (items.length === 0) {
    return (
      <div className="glass-panel rounded-lg p-5 text-sm text-slate-300">
        No watchlist companies yet. Add a seeded ticker such as NVDA, AMD, SMCI, AAPL,
        or ORCL.
      </div>
    );
  }

  return (
    <section className="glass-panel rounded-lg p-5">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[980px] border-separate border-spacing-y-2 text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-3 py-1">Company</th>
              <th className="px-3 py-1">Priority</th>
              <th className="px-3 py-1">Notes</th>
              <th className="px-3 py-1">Daily</th>
              <th className="px-3 py-1">5-Day</th>
              <th className="px-3 py-1">30-Day</th>
              <th className="px-3 py-1">Volume</th>
              <th className="px-3 py-1 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const isEditing = editingTicker === item.ticker;
              return (
                <tr key={item.ticker} className="bg-white/5 align-top">
                  <td className="rounded-l-lg px-3 py-3">
                    <button
                      type="button"
                      onClick={() => onOpenGraph(item.ticker)}
                      className="text-left transition hover:text-cyan-100"
                    >
                      <p className="font-semibold text-white">{item.ticker}</p>
                      <p className="text-xs text-slate-400">{item.name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.sector ?? "Sector N/A"} · {item.industry ?? "Industry N/A"}
                      </p>
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    {isEditing ? (
                      <input
                        type="number"
                        min="1"
                        max="5"
                        value={editPriority}
                        onChange={(event) => onEditPriorityChange(event.target.value)}
                        className="glass-input h-9 w-20 rounded-md px-2 text-sm outline-none"
                      />
                    ) : (
                      <span className="font-semibold text-slate-100">
                        {item.priority ?? "N/A"}
                      </span>
                    )}
                  </td>
                  <td className="max-w-[260px] px-3 py-3">
                    {isEditing ? (
                      <input
                        value={editNotes}
                        onChange={(event) => onEditNotesChange(event.target.value)}
                        className="glass-input h-9 w-full rounded-md px-2 text-sm outline-none"
                      />
                    ) : (
                      <p className="line-clamp-2 text-slate-300">{item.notes ?? "N/A"}</p>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <MetricBadge label="" value={item.daily_change_percent} suffix="%" />
                  </td>
                  <td className="px-3 py-3 text-slate-200">
                    {formatPercent(item.five_day_change_percent)}
                  </td>
                  <td className="px-3 py-3 text-slate-200">
                    {formatPercent(item.thirty_day_change_percent)}
                  </td>
                  <td className="px-3 py-3 text-slate-200">
                    {formatPercent(item.volume_change_percent)}
                  </td>
                  <td className="rounded-r-lg px-3 py-3">
                    <div className="flex justify-end gap-2">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => onEditSave(item.ticker)}
                            className="rounded-md border border-cyan-200/30 px-2.5 py-1.5 text-xs font-semibold text-cyan-100 transition hover:border-cyan-200/70 hover:bg-cyan-300/14 disabled:opacity-60"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={onEditCancel}
                            className="rounded-md border border-white/10 px-2.5 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-white/10"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <IconButton label="Open graph" onClick={() => onOpenGraph(item.ticker)}>
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                          </IconButton>
                          <IconButton label="Edit" onClick={() => onEditStart(item)}>
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                          </IconButton>
                          <IconButton label="Remove" onClick={() => onRemove(item.ticker)}>
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </IconButton>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function IconButton({
  label,
  onClick,
  children
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/10 text-slate-300 transition hover:border-cyan-200/60 hover:bg-cyan-300/12 hover:text-cyan-50"
    >
      {children}
    </button>
  );
}

function formatPercent(value: number | null): string {
  if (typeof value !== "number") {
    return "N/A";
  }
  return `${value > 0 ? "+" : ""}${value.toFixed(2)}%`;
}
