"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ClauseReview } from "@/components/clause-review";
import ContractUploadSection from "./contract-upload-section";
import { BurnRateChart } from "@/components/burn-rate-chart";
import { MarginChart } from "@/components/margin-chart";
import { TicketVolumeChart } from "@/components/ticket-volume-chart";

interface ProjectDetailClientProps {
  id: string;
  project: { client_name: string; contract_reference: string | null; budget_cents: number; committed_hours: number; hourly_rate_cents: number };
  clauses: Array<{
    id: string;
    clause_text: string;
    response_time_target: string | null;
    resolution_time_target: string | null;
    penalty_rate_pct: number | null;
    status: "extracted" | "confirmed" | "rejected";
  }>;
  contracts: Array<{ id: string; storage_path: string; uploaded_at: string }>;
  hours: Array<{ project_id: string; work_date: string | Date; engineer: string; hours: number }>;
  tickets: Array<{ ticket_id: string; project_id: string; priority: string | null; status: string | null; created_at: string | Date; resolved_at: string | Date | null }>;
  burnRatePct: number;
  marginResult: { marginPct: number | null; contractValueCents: number; eacCostCents: number; projectedProfitCents: number | null };
  slaExposure: { totalExposureCents: number; clauses: Array<{ clauseId: string; penaltyRatePct: number | null; breachProbability: number; exposureCents: number }> };
}

/** Client-side wrapper for the interactive project detail page. */
export default function ProjectDetailClient({
  id,
  project,
  clauses,
  contracts,
  hours,
  tickets,
  burnRatePct,
  marginResult,
  slaExposure,
}: ProjectDetailClientProps) {
  // Aggregate data for charts (computed client-side)
  const hoursByMonth = computeHoursByMonth(hours);
  const marginData = computeMarginTrend(project, hours);
  const ticketData = computeTicketVolume(tickets);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/projects" className="text-sm text-muted-foreground hover:underline mb-1 inline-block">
            ← Back to projects
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{project.client_name}</h1>
          {project.contract_reference && (
            <p className="text-sm text-muted-foreground">Ref: {project.contract_reference}</p>
          )}
        </div>
        <Link href={`/projects/${id}/edit`}>
          <Button variant="outline">Edit</Button>
        </Link>
      </div>

      {/* Commercial baseline summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${(project.budget_cents / 100).toLocaleString("en-US")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Committed Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Number(project.committed_hours).toLocaleString("en-US")}h</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hourly Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${(project.hourly_rate_cents / 100).toLocaleString("en-US")}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs: Dashboard, Clauses, Hours Import, Tickets Import */}
      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="clauses">SLA Clauses</TabsTrigger>
          <TabsTrigger value="hours">Hours Import</TabsTrigger>
          <TabsTrigger value="tickets">Tickets Import</TabsTrigger>
        </TabsList>

        {/* Dashboard tab */}
        <TabsContent value="dashboard" className="space-y-4">
          {hours.length === 0 && tickets.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center space-y-2">
                <h3 className="text-base font-medium">No data yet</h3>
                <p className="text-sm text-muted-foreground">
                  Import engineering hours and tickets to see burn rate, margin, and ticket volume trends.
                </p>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* KPI summary row */}
              <div className="grid gap-4 md:grid-cols-3">
                <KpiCard label="Burn Rate" value={`${burnRatePct}%`} />
                <KpiCard label="Gross Margin" value={marginResult.marginPct != null ? `${marginResult.marginPct}%` : "N/A"} />
                <KpiCard label="SLA Exposure" value={`$${(slaExposure.totalExposureCents / 100).toLocaleString("en-US")}`} />
              </div>

              {/* Charts */}
              <div className="grid gap-4 md:grid-cols-2">
                <BurnRateChart hoursByMonth={hoursByMonth} />
                <MarginChart data={marginData} />
              </div>
              <TicketVolumeChart data={ticketData} />
            </>
          )}
        </TabsContent>

        {/* SLA Clauses tab */}
        <TabsContent value="clauses" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Contract Upload &amp; Extraction</h2>
          </div>

          <ContractUploadSection projectId={id} contracts={contracts} />

          {contracts.length === 0 && (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                No contracts uploaded yet. Upload a PDF contract to extract SLA clauses.
              </CardContent>
            </Card>
          )}

          <div className="flex items-center justify-between pt-2">
            <h2 className="text-lg font-medium">Extracted Clauses</h2>
          </div>

          <ClauseReview projectId={id} clauses={clauses} onRefresh={() => {}} />
        </TabsContent>

        {/* Hours Import tab */}
        <TabsContent value="hours">
          <HoursImportTab projectId={id} />
        </TabsContent>

        {/* Tickets Import tab */}
        <TabsContent value="tickets">
          <TicketsImportTab projectId={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/** Small KPI card for dashboard tab — with theme-aware highlight on hover/focus. */
function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card className="transition-colors duration-200 hover:bg-[#eef4f8] dark:hover:bg-[#172233] hover:border-[#b8ceda] dark:hover:border-[#2e4a66]">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

/** Hours import tab. */
function HoursImportTab({ projectId }: { projectId: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Engineering Hours Import</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Upload a CSV or JSON file with columns: date, engineer, hours.
        </p>
        <form action={`/api/projects/${projectId}/imports/hours`} method="POST" encType="multipart/form-data">
          <div className="flex gap-2">
            <input name="file" type="file" accept=".csv,.json" className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-muted file:text-sm" />
            <Button type="submit">Import Hours</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

/** Tickets import tab. */
function TicketsImportTab({ projectId }: { projectId: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tickets Import</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Upload a CSV or JSON file with columns: ticket_id, type, priority, status, created_at, resolved_at.
        </p>
        <form action={`/api/projects/${projectId}/imports/tickets`} method="POST" encType="multipart/form-data">
          <div className="flex gap-2">
            <input name="file" type="file" accept=".csv,.json" className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-muted file:text-sm" />
            <Button type="submit">Import Tickets</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

/** Format a date to YYYY-MM for chart X-axis. */
function formatMonth(dateStr: string | Date): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Aggregate hours by month for burn rate chart. */
function computeHoursByMonth(hours: Array<{ work_date: string | Date; hours: number }>, committedHours: number = 1): Array<{ month: string; committed: number; actual: number }> {
  const byMonth = new Map<string, number>();
  for (const h of hours) {
    const m = formatMonth(h.work_date);
    byMonth.set(m, (byMonth.get(m) ?? 0) + h.hours);
  }

  const months = Array.from(byMonth.keys()).sort();
  let cumulative = 0;
  return months.map((m) => {
    cumulative += byMonth.get(m)!;
    return { month: m, committed: committedHours, actual: Math.round(cumulative * 100) / 100 };
  });
}

/** Compute margin trend over time. */
function computeMarginTrend(
  project: { budget_cents: number; hourly_rate_cents: number },
  hours: Array<{ work_date: string | Date; hours: number }>
): Array<{ month: string; marginPct: number | null }> {
  if (project.budget_cents === 0) return [];

  const byMonth = new Map<string, number>();
  for (const h of hours) {
    const m = formatMonth(h.work_date);
    byMonth.set(m, (byMonth.get(m) ?? 0) + h.hours);
  }

  const months = Array.from(byMonth.keys()).sort();
  let cumulative = 0;
  return months.map((m) => {
    cumulative += byMonth.get(m)!;
    const costCents = Math.round(cumulative * project.hourly_rate_cents);
    const projectedCost = Math.min(costCents * 2, project.budget_cents * 3);
    const profit = project.budget_cents - projectedCost;
    return { month: m, marginPct: Math.round((profit / project.budget_cents) * 10000) / 100 };
  });
}

/** Compute ticket volume by month with breach counts. */
function computeTicketVolume(tickets: Array<{ created_at: string | Date; priority: string | null }>): Array<{ month: string; total: number; breaches: number }> {
  const byMonth = new Map<string, { total: number; breaches: number }>();
  for (const t of tickets) {
    const m = formatMonth(t.created_at);
    const entry = byMonth.get(m) ?? { total: 0, breaches: 0 };
    entry.total += 1;
    if (t.priority === "P1" || t.priority === "P2") entry.breaches += 1;
    byMonth.set(m, entry);
  }

  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({ month, ...data }));
}
