import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ClauseReview } from "@/components/clause-review";
import ContractUploadSection from "./contract-upload-section";
import { BurnRateChart } from "@/components/burn-rate-chart";
import { MarginChart } from "@/components/margin-chart";
import { TicketVolumeChart } from "@/components/ticket-volume-chart";

export const instant = false;

/**
 * Project detail page — Overview, dashboard charts, contracts/clauses, hours import, tickets import.
 */
export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolved = await getResolvedParams(params);
  if (!resolved) notFound();

  // Aggregate data for charts
  const hoursByMonth = computeHoursByMonth(resolved.hours);
  const marginData = computeMarginTrend(resolved.project, resolved.hours);
  const ticketData = computeTicketVolume(resolved.tickets);

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-muted-foreground hover:underline mb-1 inline-block">
            ← Back to projects
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{resolved.project.client_name}</h1>
          {resolved.project.contract_reference && (
            <p className="text-sm text-muted-foreground">Ref: {resolved.project.contract_reference}</p>
          )}
        </div>
        <Link href={`/projects/${resolved.id}/edit`}>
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
            <p className="text-2xl font-bold">${(resolved.project.budget_cents / 100).toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Committed Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Number(resolved.project.committed_hours).toLocaleString()}h</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hourly Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${(resolved.project.hourly_rate_cents / 100).toLocaleString()}</p>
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
          {resolved.hours.length === 0 && resolved.tickets.length === 0 ? (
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
                <KpiCard label="Burn Rate" value={`${resolved.burnRatePct}%`} />
                <KpiCard label="Gross Margin" value={resolved.marginResult.marginPct != null ? `${resolved.marginResult.marginPct}%` : "N/A"} />
                <KpiCard label="SLA Exposure" value={`$${(resolved.slaExposure.totalExposureCents / 100).toLocaleString()}`} />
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

          <ContractUploadSection projectId={resolved.id} contracts={resolved.contracts} />

          {resolved.contracts.length === 0 && (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                No contracts uploaded yet. Upload a PDF contract to extract SLA clauses.
              </CardContent>
            </Card>
          )}

          <div className="flex items-center justify-between pt-2">
            <h2 className="text-lg font-medium">Extracted Clauses</h2>
          </div>

          <ClauseReview projectId={resolved.id} clauses={resolved.clauses} onRefresh={() => {}} />
        </TabsContent>

        {/* Hours Import tab */}
        <TabsContent value="hours">
          <HoursImportTab projectId={resolved.id} />
        </TabsContent>

        {/* Tickets Import tab */}
        <TabsContent value="tickets">
          <TicketsImportTab projectId={resolved.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

async function getResolvedParams(
  params: Promise<{ id: string }>
): Promise<{
  id: string;
  project: { client_name: string; contract_reference: string | null; budget_cents: number; committed_hours: number; hourly_rate_cents: number };
  clauses: Array<{id:string;clause_text:string;response_time_target:string|null;resolution_time_target:string|null;penalty_rate_pct:number|null;status:"extracted"|"confirmed"|"rejected"}>;
  contracts: Array<{id:string;storage_path:string;uploaded_at:string}>;
  hours: Array<{project_id:string;work_date:string|Date;engineer:string;hours:number}>;
  tickets: Array<{ticket_id:string;project_id:string;priority:string|null;status:string|null;created_at:string|Date;resolved_at:string|Date|null}>;
  burnRatePct: number;
  marginResult: {marginPct:number|null;contractValueCents:number;eacCostCents:number;projectedProfitCents:number|null};
  slaExposure: {totalExposureCents:number;clauses:Array<{clauseId:string;penaltyRatePct:number|null;breachProbability:number;exposureCents:number}>};
} | null> {
  "use cache";
  const { id } = await params;

  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = createServerSupabase();

  const [projectRes, clausesRes, contractsRes, hoursRes, ticketsRes] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).single(),
    supabase.from("sla_clauses").select("*").eq("project_id", id),
    supabase.from("contracts").select("*").eq("project_id", id),
    supabase.from("engineering_hours").select("*").eq("project_id", id),
    supabase.from("tickets").select("*").eq("project_id", id),
  ]);

  if (!projectRes.data) return null;

  const project = projectRes.data as { client_name: string; contract_reference: string | null; budget_cents: number; committed_hours: number; hourly_rate_cents: number };
  const hours = (hoursRes.data ?? []).map((h: Record<string, unknown>) => ({
    project_id: h.project_id as string, work_date: h.work_date as string | Date, engineer: h.engineer as string, hours: Number(h.hours),
  }));
  const tickets = (ticketsRes.data ?? []).map((t: Record<string, unknown>) => ({
    ticket_id: t.ticket_id as string, project_id: t.project_id as string, priority: t.priority as string | null, status: t.status as string | null, created_at: t.created_at as string | Date, resolved_at: t.resolved_at as string | Date | null,
  }));

  // Compute dashboard KPIs using the financial engine
  const { computeBurnRatePercent, computeGrossMargin, computeSlaExposure } = await import("@/lib/financial-engine");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const burnRatePct = computeBurnRatePercent(project as any, hours);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marginResult = computeGrossMargin(project as any, hours);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const slaExposure = computeSlaExposure(
    project as any,
    (clausesRes.data ?? []) as Array<any>,
    tickets
  );

  return {
    id,
    project,
    clauses: (clausesRes.data ?? []) as Array<{
      id: string;
      clause_text: string;
      response_time_target: string | null;
      resolution_time_target: string | null;
      penalty_rate_pct: number | null;
      status: "extracted" | "confirmed" | "rejected";
    }>,
    contracts: (contractsRes.data ?? []) as Array<{ id: string; storage_path: string; uploaded_at: string }>,
    hours,
    tickets,
    burnRatePct,
    marginResult,
    slaExposure,
  };
}

/** Format a date to YYYY-MM for chart X-axis. */
function formatMonth(dateStr: string | Date): string {
  const d = new Date(dateStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** Aggregate hours by month for burn rate chart. */
function computeHoursByMonth(hours: Array<{work_date: string | Date; hours: number}>, committedHours: number = 1): Array<{month: string; committed: number; actual: number}> {
  const byMonth = new Map<string, number>();
  for (const h of hours) {
    const m = formatMonth(h.work_date);
    byMonth.set(m, (byMonth.get(m) ?? 0) + h.hours);
  }

  // Build cumulative data sorted by month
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
  hours: Array<{work_date: string | Date; hours: number}>
): Array<{month: string; marginPct: number|null}> {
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
    // Simple running margin: (budget - cumulative_cost) / budget * 100
    const projectedCost = Math.min(costCents * 2, project.budget_cents * 3);
    const profit = project.budget_cents - projectedCost;
    return { month: m, marginPct: Math.round((profit / project.budget_cents) * 10000) / 100 };
  });
}

/** Compute ticket volume by month with breach counts. */
function computeTicketVolume(tickets: Array<{created_at: string | Date; priority:string|null}>): Array<{month: string; total: number; breaches: number}> {
  const byMonth = new Map<string, {total: number; breaches: number}>();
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

/** Small KPI card for dashboard tab. */
function KpiCard({ label, value }: { label: string; value: string }) {
  return (
    <Card>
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
