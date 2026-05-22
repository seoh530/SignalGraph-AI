import { FormEvent, useState } from "react";
import { Plus } from "lucide-react";

interface WatchlistEditorProps {
  isSaving: boolean;
  onAdd: (ticker: string, priority: number | null, notes: string) => Promise<void>;
}

export function WatchlistEditor({ isSaving, onAdd }: WatchlistEditorProps) {
  const [ticker, setTicker] = useState("");
  const [priority, setPriority] = useState("2");
  const [notes, setNotes] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedTicker = ticker.trim().toUpperCase();
    if (!normalizedTicker) {
      return;
    }
    try {
      await onAdd(
        normalizedTicker,
        priority ? Number(priority) : null,
        notes.trim()
      );
      setTicker("");
      setNotes("");
    } catch {
      // Parent component renders the friendly error message.
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-lg p-5">
      <h2 className="text-base font-semibold text-white">Add Seeded Company</h2>
      <div className="mt-4 grid gap-3 lg:grid-cols-[150px_120px_1fr_auto] lg:items-end">
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Ticker
          </span>
          <input
            value={ticker}
            onChange={(event) => setTicker(event.target.value)}
            placeholder="NVDA"
            className="glass-input h-10 rounded-md px-3 text-sm font-semibold uppercase outline-none transition"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Priority
          </span>
          <input
            type="number"
            min="1"
            max="5"
            value={priority}
            onChange={(event) => setPriority(event.target.value)}
            className="glass-input h-10 rounded-md px-3 text-sm outline-none transition"
          />
        </label>
        <label className="grid gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Notes
          </span>
          <input
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder="Market intelligence note"
            className="glass-input h-10 rounded-md px-3 text-sm outline-none transition"
          />
        </label>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-cyan-200/30 px-3 text-sm font-semibold text-cyan-100 transition hover:border-cyan-200/70 hover:bg-cyan-300/14 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add
        </button>
      </div>
    </form>
  );
}
