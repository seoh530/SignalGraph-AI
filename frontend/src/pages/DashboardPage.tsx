import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Network } from "lucide-react";
import { AxiosError } from "axios";
import { fetchMarketSnapshots, fetchTopMovers } from "../api/marketApi";
import { fetchWatchlist } from "../api/watchlistApi";
import { AttentionHighlights } from "../components/dashboard/AttentionHighlights";
import { MarketSnapshotCard } from "../components/dashboard/MarketSnapshotCard";
import { TopMoversTable } from "../components/dashboard/TopMoversTable";
import { WatchlistSummary } from "../components/dashboard/WatchlistSummary";
import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import type { MarketSnapshot, TopMover } from "../types/market";
import type { WatchlistItem } from "../types/watchlist";

export function DashboardPage() {
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [movers, setMovers] = useState<TopMover[]>([]);
  const [snapshots, setSnapshots] = useState<MarketSnapshot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadDashboard() {
      setIsLoading(true);
      setError(null);
      try {
        const [watchlistData, moverData, snapshotData] = await Promise.all([
          fetchWatchlist(),
          fetchTopMovers(10),
          fetchMarketSnapshots()
        ]);
        setWatchlist(watchlistData);
        setMovers(moverData);
        setSnapshots(snapshotData);
      } catch (caughtError) {
        setError(getErrorMessage(caughtError));
      } finally {
        setIsLoading(false);
      }
    }

    void loadDashboard();
  }, []);

  const marketCards = useMemo(() => snapshots.slice(0, 6), [snapshots]);

  function openTicker(ticker: string) {
    navigate(`/graph/${ticker}`);
  }

  return (
    <div className="min-h-screen px-5 py-5 lg:pl-[300px] lg:pr-8">
      <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cyan-200">
            SignalGraph AI · Phase 3
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-normal text-white">
            Market Intelligence Dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
            Watchlist activity, related movers, and relationship attention from seeded
            AI infrastructure data.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/graph/NVDA")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-cyan-200/30 px-4 text-sm font-semibold text-cyan-100 transition hover:border-cyan-200/70 hover:bg-cyan-300/14"
        >
          <Network className="h-4 w-4" aria-hidden="true" />
          Open Graph
        </button>
      </header>

      {isLoading ? <LoadingState message="Loading dashboard data..." /> : null}
      {error ? <ErrorState title="Unable to load dashboard" message={error} /> : null}

      {!isLoading && !error ? (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="grid gap-5">
            <TopMoversTable movers={movers} onOpenTicker={openTicker} />
            <section className="glass-panel rounded-lg p-5">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Market Snapshot Cards
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    Seeded movement metrics for the latest snapshot date
                  </p>
                </div>
              </div>
              {marketCards.length > 0 ? (
                <div className="mt-4 grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
                  {marketCards.map((snapshot) => (
                    <MarketSnapshotCard
                      key={snapshot.ticker}
                      snapshot={snapshot}
                      onOpenTicker={openTicker}
                    />
                  ))}
                </div>
              ) : (
                <p className="mt-4 rounded-md border border-white/10 bg-white/5 p-3 text-sm text-slate-300">
                  No market snapshots are available in the seeded dataset.
                </p>
              )}
            </section>
          </div>
          <div className="grid content-start gap-5">
            <WatchlistSummary
              items={watchlist}
              onOpenTicker={openTicker}
              onOpenWatchlist={() => navigate("/watchlist")}
            />
            <AttentionHighlights items={watchlist} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (!error.response) {
      return "Backend is unavailable. Start FastAPI at http://localhost:8000 or set VITE_API_BASE_URL.";
    }
  }
  return "Dashboard data could not be loaded.";
}
