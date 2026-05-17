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
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Ticker
          </span>
          <input
            name="ticker"
            value={tickerInput}
            onChange={(event) => setTickerInput(event.target.value)}
            placeholder="NVDA"
            className="h-10 rounded-md border border-slate-300 px-3 text-sm font-semibold uppercase outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Snapshot Date
          </span>
          <input
            name="snapshotDate"
            type="date"
            value={dateInput}
            onChange={(event) => setDateInput(event.target.value)}
            className="h-10 rounded-md border border-slate-300 px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          />
        </label>
        <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Depth
          </span>
          <p className="font-semibold text-ink">1</p>
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Load Graph
        </button>
      </div>
    </form>
  );
}
