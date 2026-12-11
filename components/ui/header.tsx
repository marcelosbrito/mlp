"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { NightModeToggle } from "./night-mode-toggle";

export function Header() {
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
      {/* Left: Brand */}
      <div className="flex flex-col">
        <Link href="/" className="text-lg font-bold tracking-tight text-foreground hover:text-foreground/80 transition-colors">
          MTP
        </Link>
        <span className="hidden text-[10px] font-medium uppercase tracking-wider text-text-secondary md:block">
          SLA & Margin Predictor
        </span>
      </div>

      {/* Right: Nav + Toggle */}
      <nav className="flex items-center gap-2">
        <Link href="/changelog" className="hidden rounded-md px-2 py-1 text-sm font-medium text-text-secondary hover:text-foreground md:inline-flex transition-colors">
          Changelog
        </Link>
        <Link href="/faq" className="hidden rounded-md px-2 py-1 text-sm font-medium text-text-secondary hover:text-foreground md:inline-flex transition-colors">
          FAQ
        </Link>
        <Link href="/privacy" className="hidden rounded-md px-2 py-1 text-sm font-medium text-text-secondary hover:text-foreground md:inline-flex transition-colors">
          Privacy
        </Link>
        <span className="mx-1 hidden h-4 w-px bg-border md:block" />
        <NightModeToggle />
      </nav>
    </header>
  );
}
