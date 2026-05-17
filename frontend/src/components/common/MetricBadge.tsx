interface MetricBadgeProps {
  label: string;
  value: number | null | undefined;
  suffix?: string;
}

export function MetricBadge({ label, value, suffix = "" }: MetricBadgeProps) {
  const isPositive = typeof value === "number" && value > 0;
  const isNegative = typeof value === "number" && value < 0;
  const tone = isPositive
    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
    : isNegative
      ? "border-red-200 bg-red-50 text-red-700"
      : "border-slate-200 bg-slate-50 text-slate-700";
  const display =
    typeof value === "number"
      ? `${value > 0 ? "+" : ""}${value.toFixed(2)}${suffix}`
      : "N/A";

  return (
    <div className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-xs font-semibold ${tone}`}>
      <span className="text-slate-500">{label}</span>
      <span>{display}</span>
    </div>
  );
}
