import { Handle, Position } from "@xyflow/react";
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
}

export function CompanyNode({ data }: { data: CompanyNodeData }) {
  return (
    <div
      className={`min-w-44 rounded-lg border bg-white px-3 py-3 shadow-soft ${
        data.isRoot
          ? "border-blue-500 ring-4 ring-blue-100"
          : "border-slate-200"
      }`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink">{data.label}</p>
          <p className="mt-0.5 text-xs font-medium text-slate-500">
            {data.ticker}
          </p>
        </div>
        {data.isRoot ? (
          <span className="rounded-md bg-blue-600 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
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
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-2 !border-white !bg-slate-400"
      />
    </div>
  );
}
