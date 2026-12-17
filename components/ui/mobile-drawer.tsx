"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./sidebar";

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const pathname = usePathname();
  const isMountedRef = useRef(false);

  // Close drawer on Escape key
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  // Auto-close on route navigation (pathname change after mount)
  useEffect(() => {
    if (!isMountedRef.current) {
      isMountedRef.current = true;
      return;
    }
    if (open) onClose();
  }, [pathname, open, onClose]);

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[60] bg-black/30 transition-opacity duration-200"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Drawer panel */}
      <aside className="fixed top-0 left-0 z-[61] flex h-full w-[18rem] flex-col bg-background shadow-xl transition-transform duration-200 sm:w-72">
        {/* Close button */}
        <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
          <span className="text-sm font-semibold text-foreground">Navigation</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            title="Close navigation menu"
            className="inline-flex items-center justify-center rounded-md p-1 text-text-secondary hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="material-symbols-outlined text-[1.25rem] leading-none">close</span>
          </button>
        </div>
        {/* Sidebar content */}
        <Sidebar pendingClauseCount={0} />
      </aside>
    </>
  );
}
