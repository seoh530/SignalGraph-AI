import { useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import { fetchGraph } from "../api/graphApi";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { CompanyDetailPanel } from "../components/graph/CompanyDetailPanel";
import { GraphControls } from "../components/graph/GraphControls";
import { GraphLegend } from "../components/graph/GraphLegend";
import { MarketGraph } from "../components/graph/MarketGraph";
import type { GraphNode, GraphResponse } from "../types/graph";

export function GraphPage() {
  const [ticker, setTicker] = useState("NVDA");
  const [snapshotDate, setSnapshotDate] = useState("");
  const [graph, setGraph] = useState<GraphResponse | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadGraph(nextTicker = ticker, nextSnapshotDate = snapshotDate) {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchGraph(nextTicker, nextSnapshotDate || undefined);
      setGraph(data);
      setTicker(data.root.ticker);
      setSelectedNodeId(data.root.ticker);
    } catch (caughtError) {
      setGraph(null);
      setSelectedNodeId(null);
      setError(getErrorMessage(caughtError));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadGraph("NVDA", "");
  }, []);

  const selectedNode: GraphNode | null = useMemo(() => {
    if (!graph || !selectedNodeId) {
      return null;
    }
    return graph.nodes.find((node) => node.id === selectedNodeId) ?? null;
  }, [graph, selectedNodeId]);

  return (
    <div className="grid gap-5">
      <GraphControls
        ticker={ticker}
        snapshotDate={snapshotDate}
        isLoading={isLoading}
        onSubmit={(nextTicker, nextSnapshotDate) => {
          setTicker(nextTicker);
          setSnapshotDate(nextSnapshotDate);
          void loadGraph(nextTicker, nextSnapshotDate);
        }}
      />

      {graph?.phase1_limitation ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-900">
          {graph.phase1_limitation}
        </div>
      ) : null}

      {error ? <ErrorState message={error} /> : null}

      {isLoading ? <LoadingState /> : null}

      {!isLoading && !error && graph && graph.nodes.length === 0 ? (
        <EmptyState
          title="No graph data found"
          body="The backend returned no nodes for this ticker. Try a seeded ticker such as NVDA, AMD, TSM, or MSFT."
        />
      ) : null}

      {!isLoading && !error && graph && graph.nodes.length > 0 ? (
        <div className="grid min-h-0 gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="grid gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">
                  {graph.root.name} Relationship Graph
                </h2>
                <p className="text-sm text-graphite">
                  Snapshot date: {graph.snapshot_date} · Depth: {graph.depth}
                </p>
              </div>
              <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
                {graph.nodes.length} nodes · {graph.edges.length} edges
              </div>
            </div>
            <MarketGraph
              graph={graph}
              selectedNodeId={selectedNodeId}
              onNodeSelect={setSelectedNodeId}
            />
          </div>
          <div className="grid content-start gap-4">
            <GraphLegend />
            <CompanyDetailPanel graph={graph} selectedNode={selectedNode} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response?.status === 404) {
      return "The backend could not find that ticker in the seeded Phase 1 dataset.";
    }
    if (error.code === "ECONNABORTED") {
      return "The backend request timed out. Confirm FastAPI is running on the configured backend URL.";
    }
    if (!error.response) {
      return "Backend is unavailable. Start FastAPI at http://localhost:8000 or set VITE_API_BASE_URL.";
    }
  }
  return "Unexpected graph loading error.";
}
