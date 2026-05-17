import { GitBranch, Network, Sparkles } from "lucide-react";

export function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white px-5 py-6 lg:block">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-white">
          <Network className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-lg font-semibold text-ink">SignalGraph AI</p>
          <p className="text-xs text-slate-500">Market intelligence graph</p>
        </div>
      </div>

      <nav className="space-y-2">
        <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800">
          <GitBranch className="h-4 w-4" aria-hidden="true" />
          Graph Explorer
        </div>
        <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          Briefs later
        </div>
      </nav>
    </aside>
  );
}
