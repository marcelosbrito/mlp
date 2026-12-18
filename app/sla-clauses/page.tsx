"use client";

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ClauseRow {
  id: string;
  project_id: string;
  clause_text: string;
  response_time_target: string | null;
  resolution_time_target: string | null;
  penalty_rate_pct: number | null;
  status: "extracted" | "confirmed" | "rejected";
}

/**
 * SLA Clauses governance table with Approve/Edit/Reject actions.
 */
export default function SlaClausesPage() {
  const [search, setSearch] = useState("");
  const [clauses, setClauses] = useState<ClauseRow[]>([
    {
      id: "b0000000-0000-0000-0000-000000010001",
      project_id: "b0000000-0000-0000-0000-000000000001",
      clause_text: "P1 critical incidents: response within 2 hours, resolution within 8 hours",
      response_time_target: "2h",
      resolution_time_target: "8h",
      penalty_rate_pct: 5.0,
      status: "extracted",
    },
    {
      id: "b0000000-0000-0000-0000-000000010002",
      project_id: "b0000000-0000-0000-0000-000000000001",
      clause_text: "P2 high-priority incidents: resolution within 24 hours",
      response_time_target: null,
      resolution_time_target: "24h",
      penalty_rate_pct: 3.0,
      status: "extracted",
    },
    {
      id: "b0000000-0000-0000-0000-000000010003",
      project_id: "b0000000-0000-0000-0000-000000000002",
      clause_text: "P1 outages: response within 1 hour, resolution within 4 hours",
      response_time_target: "1h",
      resolution_time_target: "4h",
      penalty_rate_pct: 8.0,
      status: "confirmed",
    },
    {
      id: "b0000000-0000-0000-0000-000000010004",
      project_id: "b0000000-0000-0000-0000-000000000002",
      clause_text: "P2 incidents: resolution within 12 hours",
      response_time_target: null,
      resolution_time_target: "12h",
      penalty_rate_pct: 5.0,
      status: "confirmed",
    },
    {
      id: "b0000000-0000-0000-0000-000000010005",
      project_id: "b0000000-0000-0000-0000-000000000002",
      clause_text: "Monthly uptime target: 99.7% with 3% penalty per 0.1% shortfall",
      response_time_target: null,
      resolution_time_target: null,
      penalty_rate_pct: 3.0,
      status: "confirmed",
    },
    {
      id: "b0000000-0000-0000-0000-000000010006",
      project_id: "b0000000-0000-0000-0000-000000000003",
      clause_text: "P2 resolution within 16 hours; 4% penalty per breach",
      response_time_target: null,
      resolution_time_target: "16h",
      penalty_rate_pct: 4.0,
      status: "confirmed",
    },
    {
      id: "b0000000-0000-0000-0000-000000010007",
      project_id: "b0000000-0000-0000-0000-000000000004",
      clause_text: "P1 critical service outage: response within 30 minutes, resolution within 2 hours — 12% penalty per breach",
      response_time_target: "30m",
      resolution_time_target: "2h",
      penalty_rate_pct: 12.0,
      status: "confirmed",
    },
    {
      id: "b0000000-0000-0000-0000-000000010008",
      project_id: "b0000000-0000-0000-0000-000000000004",
      clause_text: "P2 major incident: resolution within 6 hours — 8% penalty per breach",
      response_time_target: null,
      resolution_time_target: "6h",
      penalty_rate_pct: 8.0,
      status: "confirmed",
    },
    {
      id: "b0000000-0000-0000-0000-000000010009",
      project_id: "b0000000-0000-0000-0000-000000000004",
      clause_text: "Monthly SLA compliance report required; 5% penalty for late delivery",
      response_time_target: null,
      resolution_time_target: null,
      penalty_rate_pct: 5.0,
      status: "confirmed",
    },
  ]);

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
      {filtered.length === 0 ? (
        <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
          <p className="text-lg font-medium text-muted-foreground">No SLA clauses found</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-md border">
          <table className="w-full caption-bottom text-sm">
            <thead className="[&_tr]:border-b">
              <tr className="border-b bg-muted/50">
                <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Source PDF</th>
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
                  <td className="p-2 align-middle text-muted-foreground">
                    {c.project_id.slice(-8)}
                  </td>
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
