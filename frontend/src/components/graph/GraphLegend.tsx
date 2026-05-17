import type { GraphEdge } from "../../types/graph";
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
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-sm font-semibold text-ink">Legend</h2>
      <div className="mt-3 grid gap-2 text-xs text-slate-600">
        {categories.map((category) => (
          <div key={category} className="flex items-center gap-2">
            <span
              className="h-2.5 w-7 rounded-full"
              style={{ backgroundColor: getRelationshipColor(category) }}
            />
            <span>{category.replace("_", " ")}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs leading-5 text-slate-600">
        <p>Color = relationship category</p>
        <p>Thickness = structural weight</p>
        <p>Brightness = market attention score</p>
        <p>Animated line = active attention trigger</p>
      </div>
    </div>
  );
}
