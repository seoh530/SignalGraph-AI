import type { ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-surface text-ink">
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header
            title="Market Relationship Graph"
            subtitle="Explore seeded company, supplier, customer, competitor, and market theme relationships."
          />
          <main className="min-h-0 flex-1 p-5 lg:p-7">{children}</main>
        </div>
      </div>
    </div>
  );
}
