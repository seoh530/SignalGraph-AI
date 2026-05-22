interface MetricBadgeProps {
  label: string;
  value: number | null | undefined;
  suffix?: string;
}

export function MetricBadge({ label, value, suffix = "" }: MetricBadgeProps) {
  const isPositive = typeof value === "number" && value > 0;
  const isNegative = typeof value === "number" && value < 0;
  const tone = isPositive
    ? "border-emerald-300/30 bg-emerald-300/10 text-emerald-200"
    : isNegative
      ? "border-rose-300/30 bg-rose-300/10 text-rose-200"
      : "border-slate-300/25 bg-white/5 text-slate-200";
  const display =
    typeof value === "number"
      ? `${value > 0 ? "+" : ""}${value.toFixed(2)}${suffix}`
      : "N/A";

  return (
    <div className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-semibold ${tone}`}>
      <span className="text-slate-400">{label}</span>
      <span>{display}</span>
    </div>
  );
}
