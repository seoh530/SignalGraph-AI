import type { ReactNode } from "react";
import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="cosmic-bg relative min-h-screen overflow-hidden text-slate-100">
      <div className="starfield pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,7,17,0.12),rgba(5,7,17,0.72))]" />
      <div className="relative min-h-screen">
        <Sidebar />
        <div className="min-w-0">
          <main className="min-h-screen">{children}</main>
        </div>
      </div>
    </div>
  );
}
