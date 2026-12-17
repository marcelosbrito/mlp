"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NightModeToggle } from "./night-mode-toggle";

export function Header({ onMenuClick }: { onMenuClick?: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 60);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between border-b bg-background/95 px-4 py-3 transition-all duration-200 md:px-6 ${
        scrolled ? "border-border/50 shadow-sm backdrop-blur-[12px] bg-white/85 dark:bg-[rgba(9,13,22,0.85)]" : "border-transparent"
      }`}
    >
      {/* Left: Brand + mobile menu */}
      <div className="flex items-center gap-2">
        {onMenuClick && (
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            title="Open navigation menu"
            className="-ml-1 inline-flex items-center justify-center rounded-md p-1 text-text-secondary hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="material-symbols-outlined text-[1.35rem] leading-none">menu</span>
          </button>
        )}
        <div className="flex flex-col">
          <Link href="/" className="text-lg font-bold tracking-tight text-foreground hover:text-foreground/80 transition-colors">
            MLP
          </Link>
          <span className="hidden text-[10px] font-medium uppercase tracking-wider text-text-secondary md:block">
            SLA & Margin Predictor
          </span>
        </div>
      </div>

      {/* Right: Theme toggle */}
      <nav className="flex items-center gap-2">
        <NightModeToggle />
      </nav>
    </header>
  );
}
