"use client";

import { useState, useMemo, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface WorklogRow {
  id: string;
  project_id: string;
  client_name: string;
  work_date: string;
  engineer: string;
  planned_hours: number;
  actual_hours: number;
  hourly_rate_cents: number;
}

interface TicketRow {
  ticket_id: string;
  project_id: string;
  client_name: string;
  type: string;
  priority: string;
  status: string;
  created_at: string;
  resolved_at: string | null;
  scope_creep_flag: boolean;
}

/**
 * Operations page with two tabs: Engineering Worklogs and Support Tickets.
 * Fetches data from /api/operations which joins hours/tickets with project names.
 */
export default function OperationsPage() {
  const [worklogSearch, setWorklogSearch] = useState("");
  const [ticketSearch, setTicketSearch] = useState("");
  const [worklogs, setWorklogs] = useState<WorklogRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/operations")
      .then((res) => res.json())
      .then((data: { worklogs?: WorklogRow[]; tickets?: TicketRow[] }) => {
        setWorklogs(Array.isArray(data.worklogs) ? data.worklogs : []);
        setTickets(Array.isArray(data.tickets) ? data.tickets : []);
        setLoading(false);
      })
      .catch(() => {
        setWorklogs([]);
        setTickets([]);
        setLoading(false);
      });
  }, []);

  const filteredWorklogs = useMemo(() => {
    if (!worklogSearch.trim()) return worklogs;
    const q = worklogSearch.toLowerCase();
    return worklogs.filter(
      (w) => w.client_name.toLowerCase().includes(q) || w.engineer.toLowerCase().includes(q)
    );
  }, [worklogs, worklogSearch]);

  const filteredTickets = useMemo(() => {
    if (!ticketSearch.trim()) return tickets;
    const q = ticketSearch.toLowerCase();
    return tickets.filter(
      (t) =>
        t.ticket_id.toLowerCase().includes(q) ||
        t.client_name.toLowerCase().includes(q) ||
        t.priority.toLowerCase().includes(q)
    );
  }, [tickets, ticketSearch]);

  const formatRate = (cents: number) => `$${(cents / 100).toLocaleString("en-US")}/hr`;

  const priorityBadgeColor = (p: string) =>
    p === "P1" ? "bg-red-500 text-white" : p === "P2" ? "bg-orange-400 text-black" : "bg-blue-400 text-black";

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Hours &amp; Tickets</h1>
        <p className="text-sm text-muted-foreground">Operational ledger — engineering worklogs and support tickets</p>
      </div>

      {loading ? (
        <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
          <p className="text-lg font-medium text-muted-foreground">Loading…</p>
        </div>
      ) : (
        <Tabs defaultValue="worklogs" className="w-full">
          <TabsList>
            <TabsTrigger value="worklogs">Engineering Worklogs</TabsTrigger>
            <TabsTrigger value="tickets">Support Tickets</TabsTrigger>
          </TabsList>

          {/* ─── Engineering Worklogs Tab ─── */}
          <TabsContent value="worklogs" className="space-y-4">
            <Input
              placeholder="Search engineer or project…"
              value={worklogSearch}
              onChange={(e) => setWorklogSearch(e.target.value)}
              className="max-w-sm"
            />

            {filteredWorklogs.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
                <p className="text-lg font-medium text-muted-foreground">No worklog data found</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full caption-bottom text-sm">
                  <thead className="[&_tr]:border-b">
                    <tr className="border-b bg-muted/50">
                      <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Project</th>
                      <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Date</th>
                      <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Engineer</th>
                      <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Planned Hrs</th>
                      <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Actual Hrs</th>
                      <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Variance</th>
                      <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Rate</th>
                      <th className="h-10 px-2 text-right align-middle font-medium text-muted-foreground tabular-nums">Burn $</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-0">
                    {filteredWorklogs.map((w) => (
                      <tr key={w.id} className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-2 align-middle font-medium">{w.client_name}</td>
                        <td className="p-2 align-middle">{new Date(w.work_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</td>
                        <td className="p-2 align-middle text-muted-foreground">{w.engineer}</td>
                        <td className="p-2 align-middle text-right tabular-nums">{w.planned_hours}h</td>
                        <td className={`p-2 align-middle text-right tabular-nums font-medium ${w.actual_hours > w.planned_hours ? "text-red-600" : ""}`}>
                          {w.actual_hours}h
                        </td>
                        <td className={`p-2 align-middle text-right tabular-nums ${w.actual_hours > w.planned_hours ? "text-red-600 font-semibold" : "text-green-600"}`}>
                          {w.actual_hours - w.planned_hours > 0 ? "+" : ""}{w.actual_hours - w.planned_hours}h
                        </td>
                        <td className="p-2 align-middle text-right tabular-nums">{formatRate(w.hourly_rate_cents)}</td>
                        <td className="p-2 align-middle text-right tabular-nums font-medium">
                          ${((w.actual_hours * w.hourly_rate_cents) / 100).toLocaleString("en-US")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          {/* ─── Support Tickets Tab ─── */}
          <TabsContent value="tickets" className="space-y-4">
            <Input
              placeholder="Search ticket key, project, or priority…"
              value={ticketSearch}
              onChange={(e) => setTicketSearch(e.target.value)}
              className="max-w-sm"
            />

            {filteredTickets.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-md border-2 border-dashed p-12">
                <p className="text-lg font-medium text-muted-foreground">No tickets found</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-md border">
                <table className="w-full caption-bottom text-sm">
                  <thead className="[&_tr]:border-b">
                    <tr className="border-b bg-muted/50">
                      <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Ticket</th>
                      <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Project</th>
                      <th className="h-10 px-2 text-center align-middle font-medium text-muted-foreground">Type</th>
                      <th className="h-10 px-2 text-center align-middle font-medium text-muted-foreground">Priority</th>
                      <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Status</th>
                      <th className="h-10 px-2 text-left align-middle font-medium text-muted-foreground">Created</th>
                      <th className="h-10 px-2 text-center align-middle font-medium text-muted-foreground">Scope Creep</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr:last-child]:border-0">
                    {filteredTickets.map((t) => (
                      <tr key={t.ticket_id} className="border-b transition-colors hover:bg-muted/50">
                        <td className="p-2 align-middle font-mono text-sm">{t.ticket_id}</td>
                        <td className="p-2 align-middle">{t.client_name}</td>
                        <td className="p-2 align-middle text-center">
                          <Badge variant="outline" className="text-xs">{t.type}</Badge>
                        </td>
                        <td className="p-2 align-middle text-center">
                          <Badge className={`${priorityBadgeColor(t.priority)} text-xs`}>{t.priority}</Badge>
                        </td>
                        <td className="p-2 align-middle">
                          <span className={`text-sm ${t.status === "open" ? "text-blue-600 font-medium" : "text-muted-foreground"}`}>
                            {t.status}
                          </span>
                        </td>
                        <td className="p-2 align-middle text-xs">
                          {new Date(t.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                        </td>
                        <td className="p-2 align-middle text-center">
                          {t.scope_creep_flag ? (
                            <Badge variant="destructive" className="text-xs">⚠ Flagged</Badge>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
