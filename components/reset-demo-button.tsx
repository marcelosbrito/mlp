"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Client-side reset demo data button.
 * Calls POST /api/reset-demo and shows loading/success/error feedback.
 */
export function ResetDemoButton() {
  const [state, setState] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleReset() {
    if (state !== "idle") return;
    setState("loading");
    try {
      const res = await fetch("/api/reset-demo", { method: "POST" });
      if (!res.ok) throw new Error(res.statusText);
      setState("success");
      setTimeout(() => setState("idle"), 3000);
      // Refresh the page data by reloading the route cache
      window.location.reload();
    } catch {
      setState("error");
      setTimeout(() => setState("idle"), 3000);
    }
  }

  const variant = state === "success" ? "default" : "secondary";
  const disabled = state !== "idle";

  return (
    <Button
      variant={variant}
      onClick={handleReset}
      disabled={disabled}
      title="Restore all projects, hours, tickets, and clauses to their initial demo state"
    >
      {state === "loading" && (
        <span className="inline-flex items-center gap-2">
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" opacity="0.25"/>
            <path d="M4 12a8 8 0 018-8V2a10 10 0 00-10 10h2z" fill="currentColor"/>
          </svg>
          Resetting…
        </span>
      )}
      {state === "success" && <span>✓ Demo data reset</span>}
      {state === "error" && <span>Reset failed — check console</span>}
      {state === "idle" && <span>Reset Demo Data</span>}
    </Button>
  );
}
