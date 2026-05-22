import { GitBranch, LayoutDashboard, ListChecks, Network } from "lucide-react";
import { NavLink } from "react-router-dom";

export function Sidebar() {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium transition ${
      isActive
        ? "bg-cyan-300/12 text-cyan-100"
        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
    }`;

  return (
    <aside className="fixed left-5 top-5 z-30 hidden w-64 lg:block">
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center text-cyan-200 drop-shadow-[0_0_18px_rgba(103,232,249,0.5)]">
          <Network className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-lg font-semibold text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
            SignalGraph AI
          </p>
          <p className="text-xs uppercase tracking-[0.14em] text-cyan-200 drop-shadow-[0_0_14px_rgba(103,232,249,0.38)]">
            Phase 3 MVP
          </p>
        </div>
      </div>

      <nav className="grid gap-1">
        <NavLink to="/" className={linkClass} end>
          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
          Dashboard
        </NavLink>
        <NavLink to="/graph" className={linkClass}>
          <GitBranch className="h-4 w-4" aria-hidden="true" />
          Graph
        </NavLink>
        <NavLink to="/watchlist" className={linkClass}>
          <ListChecks className="h-4 w-4" aria-hidden="true" />
          Watchlist
        </NavLink>
      </nav>
    </aside>
  );
}
