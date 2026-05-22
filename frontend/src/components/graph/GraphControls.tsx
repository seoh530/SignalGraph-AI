import { FormEvent, useEffect, useState } from "react";
import { Search } from "lucide-react";

interface GraphControlsProps {
  ticker: string;
  snapshotDate: string;
  isLoading: boolean;
  onSubmit: (ticker: string, snapshotDate: string) => void;
}

export function GraphControls({
  ticker,
  snapshotDate,
  isLoading,
  onSubmit
}: GraphControlsProps) {
  const [tickerInput, setTickerInput] = useState(ticker);
  const [dateInput, setDateInput] = useState(snapshotDate);

  useEffect(() => {
    setTickerInput(ticker);
  }, [ticker]);

  useEffect(() => {
    setDateInput(snapshotDate);
  }, [snapshotDate]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const normalizedTicker = String(formData.get("ticker") ?? "")
      .trim()
      .toUpperCase();
    const selectedDate = String(formData.get("snapshotDate") ?? "");
    if (!normalizedTicker) {
      return;
    }
    setTickerInput(normalizedTicker);
    setDateInput(selectedDate);
    onSubmit(normalizedTicker, selectedDate);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="p-0"
    >
      <div className="grid gap-3 md:grid-cols-[130px_165px_46px_auto] md:items-end">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            Ticker
          </span>
          <input
            name="ticker"
            value={tickerInput}
            onChange={(event) => setTickerInput(event.target.value)}
            placeholder="NVDA"
            className="glass-input h-10 rounded-md px-3 text-sm font-semibold uppercase outline-none transition"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            Snapshot Date
          </span>
          <input
            name="snapshotDate"
            type="date"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
            className="glass-input h-10 rounded-md px-3 text-sm outline-none transition"
          />
        </label>
        <div className="px-1 py-2 text-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
            Depth
          </span>
          <p className="font-semibold text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">1</p>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-cyan-200/30 bg-transparent px-3 text-sm font-semibold text-cyan-100 shadow-none backdrop-blur-sm transition hover:border-cyan-200/70 hover:bg-cyan-300/18 hover:text-white hover:shadow-[0_0_22px_rgba(45,212,191,0.22)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Load Graph
        </button>
      </div>
    </form>
  );
}
