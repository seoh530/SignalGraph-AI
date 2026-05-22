import { useEffect, useMemo, useState } from "react";
import { AxiosError } from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { fetchGraph } from "../api/graphApi";
import { EmptyState } from "../components/common/EmptyState";
import { ErrorState } from "../components/common/ErrorState";
import { LoadingState } from "../components/common/LoadingState";
import { CompanyDetailPanel } from "../components/graph/CompanyDetailPanel";
import { GraphControls } from "../components/graph/GraphControls";
import { GraphLegend } from "../components/graph/GraphLegend";
import { MarketGraph } from "../components/graph/MarketGraph";
import type { GraphLayoutMode } from "../components/graph/graphLayout";
import type { GraphNode, GraphResponse } from "../types/graph";

export function GraphPage() {
  const navigate = useNavigate();
  const { tickerParam } = useParams();
  const initialTicker = tickerParam?.trim().toUpperCase() || "NVDA";
  const [ticker, setTicker] = useState(initialTicker);
  const [snapshotDate, setSnapshotDate] = useState("");
  const [layoutMode, setLayoutMode] = useState<GraphLayoutMode>("grouped");
  const [graph, setGraph] = useState<GraphResponse | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isDetailPanelOpen, setIsDetailPanelOpen] = useState(true);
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
      setIsDetailPanelOpen(false);
    } catch (caughtError) {
      setGraph(null);
      setSelectedNodeId(null);
      setIsDetailPanelOpen(false);
      setError(getErrorMessage(caughtError));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const nextTicker = tickerParam?.trim().toUpperCase() || "NVDA";
    void loadGraph(nextTicker, snapshotDate);
  }, [tickerParam]);

  const selectedNode: GraphNode | null = useMemo(() => {
    if (!graph || !selectedNodeId) {
      return null;
    }
    return graph.nodes.find((node) => node.id === selectedNodeId) ?? null;
  }, [graph, selectedNodeId]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {!isLoading && !error && graph && graph.nodes.length > 0 ? (
        <MarketGraph
          graph={graph}
          selectedNodeId={selectedNodeId}
          detailPanelOpen={isDetailPanelOpen}
          layoutMode={layoutMode}
          onNodeSelect={(nodeId) => {
            setSelectedNodeId(nodeId);
            setIsDetailPanelOpen(nodeId !== graph.root.ticker);
          }}
        />
      ) : null}

      <div className="pointer-events-none absolute inset-x-5 top-5 z-20 flex flex-col gap-3 lg:left-[300px] lg:right-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-end">
          <div className="pointer-events-auto w-full max-w-[520px]">
            <GraphControls
              ticker={ticker}
              snapshotDate={snapshotDate}
              isLoading={isLoading}
              onSubmit={(nextTicker, nextSnapshotDate) => {
                setTicker(nextTicker);
                setSnapshotDate(nextSnapshotDate);
                navigate(`/graph/${nextTicker}`);
                void loadGraph(nextTicker, nextSnapshotDate);
              }}
            />
          </div>
          <div className="pointer-events-auto flex h-10 overflow-hidden rounded-md border border-white/10 bg-slate-950/50 text-xs font-semibold backdrop-blur-xl">
            <button
              type="button"
              onClick={() => setLayoutMode("grouped")}
              className={`px-3 transition ${
                layoutMode === "grouped"
                  ? "bg-cyan-300/18 text-cyan-50"
                  : "text-slate-300 hover:bg-white/10"
              }`}
            >
              Grouped by Category
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("flat")}
              className={`border-l border-white/10 px-3 transition ${
                layoutMode === "flat"
                  ? "bg-cyan-300/18 text-cyan-50"
                  : "text-slate-300 hover:bg-white/10"
              }`}
            >
              Flat Layout
            </button>
          </div>
        </div>

        {graph && graph.nodes.length > 0 ? (
          <div className="pointer-events-auto flex w-full flex-wrap items-center justify-end gap-3 px-1 py-1">
            <div>
              <h2 className="text-right text-sm font-semibold text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.72)]">
                {graph.root.name} Relationship Graph
              </h2>
              <p className="text-right text-xs leading-5 text-slate-300 drop-shadow-[0_2px_12px_rgba(0,0,0,0.72)]">
                Snapshot date: {graph.snapshot_date} · Depth: {graph.depth}
              </p>
            </div>
            <div className="text-sm font-semibold text-cyan-100 drop-shadow-[0_0_14px_rgba(103,232,249,0.44)]">
              {graph.nodes.length} nodes · {graph.edges.length} edges
            </div>
          </div>
        ) : null}

        {graph?.phase1_limitation ? (
          <div className="glass-panel pointer-events-auto w-full rounded-lg px-4 py-3 text-sm font-medium text-amber-100">
            {graph.phase1_limitation}
          </div>
        ) : null}
      </div>

      <div className="pointer-events-none absolute inset-x-5 top-[320px] z-20 lg:left-auto lg:right-5 lg:top-32 lg:w-[430px]">
        <div className="pointer-events-auto">
          {!isLoading && !error && graph && graph.nodes.length > 0 && isDetailPanelOpen ? (
            <CompanyDetailPanel
              graph={graph}
              selectedNode={selectedNode}
              onClose={() => setIsDetailPanelOpen(false)}
            />
          ) : null}
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-5 left-5 z-20 hidden w-64 lg:block">
        <div className="pointer-events-auto">
          {!isLoading && !error && graph && graph.nodes.length > 0 ? <GraphLegend /> : null}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center px-5">
        <div className="pointer-events-auto w-full max-w-xl">
          {error ? <ErrorState message={error} /> : null}
          {isLoading ? <LoadingState /> : null}
          {!isLoading && !error && graph && graph.nodes.length === 0 ? (
            <EmptyState
              title="No graph data found"
              body="The backend returned no nodes for this ticker. Try a seeded ticker such as NVDA, AMD, TSM, or MSFT."
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    if (error.response?.status === 404) {
      return "This company is not in the current seeded dataset yet. Future versions may support AI-powered relationship discovery for new companies.";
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
