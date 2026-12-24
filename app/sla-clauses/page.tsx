"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ClauseRow {
  id: string;
  project_id: string;
  client_name: string;
  clause_text: string;
  response_time_target: string | null;
  resolution_time_target: string | null;
  penalty_rate_pct: number | null;
  status: "extracted" | "confirmed" | "rejected";
}

/**
 * SLA Clauses governance table with Approve/Edit/Reject actions.
 * Fetches data from /api/sla-clauses which joins clauses with project names.
 */
export default function SlaClausesPage() {
  const [search, setSearch] = useState("");
  const [clauses, setClauses] = useState<ClauseRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/sla-clauses")
      .then((res) => res.json())
      .then((data: ClauseRow[]) => {
        setClauses(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setClauses([]);
        setLoading(false);
      });
  }, []);

  const [actionStates, setActionStates] = useState<Record<string, "pending" | "success">>({});

  const filtered = useMemo(() => {
    if (!search.trim()) return clauses;
    const q = search.toLowerCase();
    return clauses.filter(
      (c) =>
        c.clause_text.toLowerCase().includes(q) ||
        String(c.penalty_rate_pct).includes(q)
    );
  }, [clauses, search]);

  const statusBadgeColor = (status: string) =>
    status === "confirmed"
      ? "bg-green-500 text-white"
      : status === "extracted"
        ? "bg-amber-400 text-black"
        : "bg-red-500 text-white";

  const statusLabel = (status: string) =>
    status === "confirmed" ? "Approved" : status === "extracted" ? "Pending Review" : "Rejected";

  /** Optimistically update clause status, then persist to Supabase. */
  const handleAction = useCallback(
    async (clauseId: string, newStatus: "confirmed" | "rejected") => {
      // Optimistic UI update — show success immediately
      setClauses((prev) =>
        prev.map((c) => (c.id === clauseId ? { ...c, status: newStatus } : c))
      );
      setActionStates((prev) => ({ ...prev, [clauseId]: "pending" }));

      const endpoint =
        newStatus === "confirmed"
          ? "/api/clauses/[id]/approve"
          : "/api/clauses/[id]/reject";

      try {
        await fetch(endpoint.replace("[id]", clauseId), { method: "POST" });
        setActionStates((prev) => ({ ...prev, [clauseId]: "success" }));
      } catch {
        // Rollback on failure — restore original status
        setClauses((prev) =>
          prev.map((c) => (c.id === clauseId ? { ...c, status: "extracted" } : c))
        );
        delete actionStates[clauseId];
      }
    },
    [actionStates]
  );

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">SLA Clauses</h1>
        <p className="text-sm text-muted-foreground">
          Human-in-the-loop governance — {filtered.length} clauses
        </p>
      </div>

      {/* Search */}
      <Input
        placeholder="Search clause text or penalty rate…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
      />

      {/* Table */}
      {loading ? (
        <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
          <p className="text-lg font-medium text-muted-foreground">Loading…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
          <p className="text-lg font-medium text-muted-foreground">No SLA clauses found</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b bg-muted/50">
                <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Project</th>
                <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Penalty Description</th>
                <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Response</th>
                <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Resolution</th>
                <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Penalty %</th>
                <th className="h-10 px-2 text-center align-middle font-medium text-muted-foreground">Status</th>
                <th className="h-10 px-2 text-center align-middle font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="[&_tr:last-child]:border-0">
              {filtered.map((c) => (
                <tr key={c.id} className="border-b transition-colors hover:bg-muted/50">
                  <td className="p-2 align-middle text-muted-foreground">{c.client_name}</td>
                  <td className="p-2 align-middle max-w-xs truncate">{c.clause_text}</td>
                  <td className="p-2 align-middle text-right tabular-nums">
                    {c.response_time_target ?? "—"}
                  </td>
                  <td className="p-2 align-middle text-right tabular-nums">
                    {c.resolution_time_target ?? "—"}
                  </td>
                  <td className="p-2 align-middle text-right tabular-nums font-medium">
                    {c.penalty_rate_pct != null ? `${c.penalty_rate_pct}%` : "—"}
                  </td>
                  <td className="p-2 align-middle text-center">
                    <Badge variant="secondary" className={`${statusBadgeColor(c.status)} text-xs`}>
                      {statusLabel(c.status)}
                    </Badge>
                  </td>
                  <td className="p-2 align-middle">
                    <div className="flex items-center justify-center gap-1.5">
                      {c.status === "extracted" && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-green-600 hover:text-green-700 text-xs"
                            onClick={() => handleAction(c.id, "confirmed")}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700 text-xs"
                            onClick={() => handleAction(c.id, "rejected")}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {c.status === "confirmed" && (
                        <span className="text-xs text-muted-foreground">Confirmed</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
