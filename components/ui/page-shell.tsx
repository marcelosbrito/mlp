"use client";

import { useState, useCallback, useEffect } from "react";
import { Header } from "./header";
import { Footer } from "./footer";
import { Sidebar } from "./sidebar";
import { MobileDrawer } from "./mobile-drawer";
import { createBrowserSupabase } from "@/lib/supabase/client";

interface PageShellProps {
  children: React.ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const [pendingClauseCount, setPendingClauseCount] = useState<number>(0);

  // Apply theme from localStorage after hydration (client-only)
  useEffect(() => {
    try {
      const theme = localStorage.getItem("mtp-theme");
      if (theme === "light") {
        document.documentElement.classList.remove("dark");
      } else {
        document.documentElement.classList.add("dark");
      }
    } catch {
      // localStorage unavailable — keep default dark
    }

    // Listen for cross-tab theme changes
    const handler = (e: StorageEvent) => {
      if (e.key === "mtp-theme") {
        if (e.newValue === "light") {
          document.documentElement.classList.remove("dark");
        } else {
          document.documentElement.classList.add("dark");
        }
      }
    };
    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, []);

  // Fetch pending_review clause count from Supabase for sidebar badge
  useEffect(() => {
    let cancelled = false;
    async function fetchPendingClauses() {
      try {
        const supabase = createBrowserSupabase();
        const { count, error } = await supabase
          .from("sla_clauses")
          .select("id", { count: "exact", head: true })
          .eq("status", "extracted");

        if (!cancelled && !error) {
          setPendingClauseCount(count ?? 0);
        }
      } catch {
        // Supabase unavailable — silently keep 0 (badge won't render)
        setPendingClauseCount(0);
      }
    }
    fetchPendingClauses();
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      {/* Header — fixed top */}
      <Header onMenuClick={openDrawer} />

      {/* Mobile drawer overlay — z-[61] above header's z-50 */}
      <MobileDrawer open={drawerOpen} onClose={closeDrawer} />

      {/* Main layout grid: sidebar + content below header */}
      <div className="flex flex-1 pt-[60px]">
        {/* Desktop sidebar — hidden on mobile, visible at lg+ */}
        <aside className="hidden h-[calc(100vh-4rem)] w-64 shrink-0 border-r border-border/50 bg-background/30 md:block lg:w-64">
          <Sidebar pendingClauseCount={pendingClauseCount} />
        </aside>

        {/* Page content */}
        <main className="flex min-w-0 flex-1 flex-col">{children}</main>
      </div>

      {/* Footer — minimal, below main content */}
      <Footer />
    </>
  );
}
