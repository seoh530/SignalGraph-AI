import { Handle, Position } from "@xyflow/react";
import type { RelationshipCategory } from "../../types/graph";
import { MetricBadge } from "../common/MetricBadge";

export interface CompanyNodeData {
  [key: string]: unknown;
  label: string;
  ticker: string;
  sector: string | null;
  industry: string | null;
  dailyChangePercent: number | null;
  relationshipScore: number;
  isRoot: boolean;
  visualGroup?: RelationshipCategory | "ROOT";
  groupLabel?: string;
  relationshipCategory?: RelationshipCategory | null;
  subType?: string | null;
  importanceScore: number;
  importanceTier: "root" | "major" | "strong" | "standard" | "compact";
  nodeWidth: number;
  nodeHeight: number;
}

export function CompanyNode({ data }: { data: CompanyNodeData }) {
  const dimensionClass = {
    root: "min-h-[132px] w-64 px-4 py-4",
    major: "min-h-[124px] w-60 px-4 py-4",
    strong: "min-h-[112px] w-56 px-3.5 py-3.5",
    standard: "min-h-[102px] w-52 px-3 py-3",
    compact: "min-h-[88px] w-44 px-2.5 py-2.5"
  }[data.importanceTier];
  const nameClass =
    data.importanceTier === "root" || data.importanceTier === "major"
      ? "text-base"
      : data.importanceTier === "compact"
        ? "text-xs"
        : "text-sm";

  return (
    <div
      className={`${dimensionClass} cursor-pointer rounded-lg border shadow-[0_18px_42px_rgba(0,0,0,0.28)] backdrop-blur-xl transition hover:-translate-y-0.5 ${
        data.isRoot
          ? "border-cyan-200/80 bg-cyan-200/14 ring-4 ring-cyan-300/15"
          : "border-slate-300/20 bg-slate-950/62 hover:border-cyan-200/40"
      }`}
    >
      <Handle
        type="target"
        id="target-left"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-slate-950 !bg-cyan-200"
      />
      <Handle
        type="source"
        id="source-left"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-slate-950 !bg-cyan-200"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`truncate font-semibold text-white ${nameClass}`}>{data.label}</p>
          <p className="mt-0.5 text-xs font-medium text-slate-400">
            {data.ticker}
          </p>
        </div>
        {data.isRoot ? (
          <span className="rounded-md bg-cyan-200 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-slate-950">
            Root
          </span>
        ) : null}
      </div>
      <div className="mt-3">
        <MetricBadge
          label="Daily"
          value={data.dailyChangePercent}
          suffix="%"
        />
      </div>
      <Handle
        type="target"
        id="target-right"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-slate-950 !bg-cyan-200"
      />
      <Handle
        type="source"
        id="source-right"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-slate-950 !bg-cyan-200"
      />
    </div>
  );
}
