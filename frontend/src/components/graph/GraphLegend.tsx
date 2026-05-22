import type { GraphEdge } from "../../types/graph";
import { CATEGORY_META } from "./graphLayout";
import { getRelationshipColor } from "./graphStyles";

const categories: GraphEdge["relationship_category"][] = [
  "STRUCTURAL",
  "BUSINESS",
  "SUPPLY_CHAIN",
  "COMPETITIVE",
  "THEMATIC",
  "DERIVED"
];

export function GraphLegend() {
  return (
    <div className="glass-panel rounded-lg p-4">
      <h2 className="text-sm font-semibold text-white">Legend</h2>
      <div className="mt-3 grid gap-2 text-xs text-slate-300">
        {categories.map((category) => (
          <div key={category} className="grid gap-1">
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-7 rounded-full"
                style={{ backgroundColor: getRelationshipColor(category) }}
              />
              <span>{CATEGORY_META[category].label}</span>
            </div>
            <span
              className="pl-9 text-[11px] leading-4 text-slate-500"
            >
              {CATEGORY_META[category].description}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-2 border-t border-white/10 pt-3 text-xs leading-5 text-slate-400">
        <p>Nodes are grouped by relationship category.</p>
        <p>A company with multiple links uses its strongest direct root relationship for placement.</p>
        <p>Card size = strongest direct relationship importance.</p>
        <p>Color = relationship category</p>
        <p>Thickness = structural weight</p>
        <p>Brightness = market attention score</p>
        <p>Animated line = active attention trigger</p>
      </div>
    </div>
  );
}
