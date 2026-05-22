import { useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import { useNavigate } from "react-router-dom";
import {
  addWatchlistItem,
  deleteWatchlistItem,
  fetchWatchlist,
  updateWatchlistItem
} from "../api/watchlistApi";
import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { WatchlistEditor } from "../components/watchlist/WatchlistEditor";
import { WatchlistItemCard } from "../components/watchlist/WatchlistItemCard";
import { WatchlistTable } from "../components/watchlist/WatchlistTable";
import type { WatchlistItem } from "../types/watchlist";

export function WatchlistPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<WatchlistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [editingTicker, setEditingTicker] = useState<string | null>(null);
  const [editPriority, setEditPriority] = useState("");
  const [editNotes, setEditNotes] = useState("");

  async function loadWatchlist() {
    setError(null);
    const data = await fetchWatchlist();
    setItems(data);
  }

  useEffect(() => {
    async function loadInitialData() {
      setIsLoading(true);
      try {
        await loadWatchlist();
      } catch (caughtError) {
        setError(getErrorMessage(caughtError));
      } finally {
        setIsLoading(false);
      }
    }

    void loadInitialData();
  }, []);

  const topItems = useMemo(() => items.slice(0, 3), [items]);

  async function handleAdd(ticker: string, priority: number | null, notes: string) {
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await addWatchlistItem({ ticker, priority, notes });
      await loadWatchlist();
      setNotice(`${ticker} added to the watchlist.`);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
      throw caughtError;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdate(ticker: string) {
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await updateWatchlistItem(ticker, {
        priority: editPriority ? Number(editPriority) : null,
        notes: editNotes
      });
      setEditingTicker(null);
      await loadWatchlist();
      setNotice(`${ticker} updated.`);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleRemove(ticker: string) {
    setIsSaving(true);
    setError(null);
    setNotice(null);
    try {
      await deleteWatchlistItem(ticker);
      await loadWatchlist();
      setNotice(`${ticker} removed from the watchlist.`);
    } catch (caughtError) {
      setError(getErrorMessage(caughtError));
    } finally {
      setIsSaving(false);
    }
  }

  function startEditing(item: WatchlistItem) {
    setEditingTicker(item.ticker);
    setEditPriority(item.priority === null ? "" : String(item.priority));
    setEditNotes(item.notes ?? "");
  }

  function openGraph(ticker: string) {
    navigate(`/graph/${ticker}`);
  }

  return (
    <div className="min-h-screen px-5 py-5 lg:pl-[300px] lg:pr-8">
      <header className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200">
          SignalGraph AI · Phase 3
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-normal text-white">
          Watchlist Manager
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
          Track seeded AI infrastructure companies with mock market movement and
          relationship activity.
        </p>
      </header>

      <div className="grid gap-5">
        <WatchlistEditor isSaving={isSaving} onAdd={handleAdd} />

        {notice ? (
          <div className="rounded-lg border border-emerald-300/20 bg-emerald-300/10 p-3 text-sm font-medium text-emerald-100">
            {notice}
          </div>
        ) : null}
        {error ? <ErrorState title="Watchlist action failed" message={error} /> : null}
        {isLoading ? <LoadingState message="Loading watchlist..." /> : null}

        {!isLoading ? (
          <>
            {topItems.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-3">
                {topItems.map((item) => (
                  <WatchlistItemCard
                    key={item.ticker}
                    item={item}
                    onOpenGraph={openGraph}
                  />
                ))}
              </div>
            ) : null}
            <WatchlistTable
              items={items}
              editingTicker={editingTicker}
              editPriority={editPriority}
              editNotes={editNotes}
              isSaving={isSaving}
              onEditStart={startEditing}
              onEditCancel={() => setEditingTicker(null)}
              onEditPriorityChange={setEditPriority}
              onEditNotesChange={setEditNotes}
              onEditSave={handleUpdate}
              onRemove={handleRemove}
              onOpenGraph={openGraph}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response?.status === 404) {
      return "This company is not in the current seeded dataset yet. Future versions may support AI-powered relationship discovery for new companies.";
    }
    if (error.response?.status === 409) {
      return "That ticker is already on the watchlist.";
    }
    if (!error.response) {
      return "Backend is unavailable. Start FastAPI at http://localhost:8000 or set VITE_API_BASE_URL.";
    }
  }
  return "The watchlist could not be updated.";
}
