"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

const STORAGE_KEY = "mtp-sidebar-collapsed";

interface SidebarLink {
  href: string;
  icon: string;
  label: string;
}

interface SidebarGroup {
  header: string;
  links: SidebarLink[];
}

const sidebarGroups: SidebarGroup[] = [
  {
    header: "OVERVIEW",
    links: [{ href: "/", icon: "dashboard", label: "Executive Dashboard" }],
  },
  {
    header: "OPERATIONS",
    links: [
      { href: "/projects", icon: "folder_managed", label: "Projects & P&L" },
      { href: "/contracts", icon: "description", label: "Contracts & PDFs" },
      { href: "/sla-clauses", icon: "gavel", label: "SLA Clauses" },
      { href: "/operations", icon: "schedule", label: "Hours & Tickets" },
    ],
  },
  {
    header: "INGESTION & AI",
    links: [
      { href: "/imports", icon: "upload_file", label: "Data Imports" },
      { href: "/insights", icon: "psychology", label: "AI Risk Insights" },
    ],
  },
];

export function Sidebar({ pendingClauseCount }: { pendingClauseCount?: number }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });

  // Persist collapse state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, String(collapsed));
    } catch {
      // localStorage unavailable (private browsing) — silently ignore
    }
  }, [collapsed]);

  const toggle = () => setCollapsed((c) => !c);

  // Compute active state (client-only, safe after hydration)
  const isActiveLink = (href: string) => {
    if (!pathname) return false;
    return pathname === href || (href !== "/" && pathname.startsWith(href));
  };

  return (
    <aside aria-label="Workspace navigation" className="flex h-full flex-col">
      {/* suppressHydrationWarning because usePathname() differs between SSR & client */}
      <nav suppressHydrationWarning className="flex flex-1 flex-col gap-y-2 py-3">
        {sidebarGroups.map((group) => (
          <div key={group.header} className="space-y-1">
            {/* Group header */}
            {!collapsed && (
              <span className="px-4 pb-1 pt-2 text-[10px] font-bold tracking-[0.15em] uppercase text-muted-foreground/70">
                {group.header}
              </span>
            )}

            {/* Links — plain <a> tags for consistent SSR/client DOM output */}
            {group.links.map((link) => {
              const active = isActiveLink(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  title={link.label}
                  aria-label={!collapsed ? undefined : link.label}
                  aria-current={active ? "page" : undefined}
                  className={`group flex items-center gap-x-3 rounded-md px-4 py-2 text-sm transition-colors ${
                    active
                      ? "bg-slate-200/70 dark:bg-slate-800/80 font-semibold text-slate-950 dark:text-white"
                      : "text-text-secondary hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-foreground"
                  } ${collapsed ? "justify-center px-2" : ""} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                >
                  <span className="material-symbols-outlined text-[1.25rem] leading-none">
                    {link.icon}
                  </span>
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate">{link.label}</span>
                      {/* SLA Clauses pending badge */}
                      {link.href === "/sla-clauses" &&
                        pendingClauseCount != null &&
                        pendingClauseCount > 0 && (
                          <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-bold text-white">
                            {pendingClauseCount}
                          </span>
                        )}
                    </>
                  )}
                </a>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Collapse toggle — desktop only */}
      <div className="mt-auto border-t border-border/50">
        <button
          type="button"
          onClick={toggle}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex w-full items-center justify-center gap-x-2 py-3 text-sm text-text-secondary transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={`material-symbols-outlined text-[1.1rem] leading-none transition-transform ${collapsed ? "rotate-180" : ""}`}>
            {collapsed ? "chevron_right" : "chevron_left"}
          </span>
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
