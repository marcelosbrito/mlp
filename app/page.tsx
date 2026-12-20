import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import type { DashboardKpi } from "@/lib/financial-engine";
import { ResetDemoButton } from "@/components/reset-demo-button";

/**
 * Executive Dashboard — Portfolio overview with KPI cards and risk indicators.
 */
export default async function HomePage() {
  const { projects, pendingByProject } = await getDashboardData();

  // Portfolio-level summary
  const totalProjects = projects.length;
  const criticalCount = projects.filter((p) => p.riskLevel === "red").length;
  const warningCount = projects.filter((p) => p.riskLevel === "amber").length;
  const avgBurnRate =
    totalProjects > 0
      ? Math.round(projects.reduce((s, p) => s + p.burnRatePct, 0) / totalProjects * 100) / 100
      : 0;

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Executive Dashboard</h1>
          <p className="text-sm text-muted-foreground">Portfolio overview — {totalProjects} project{totalProjects !== 1 ? "s" : ""}</p>
        </div>
        <div className="flex items-center gap-2">
          <ResetDemoButton />
          <Link href="/projects/new">
            <Button>New Project</Button>
          </Link>
        </div>
      </div>

      {/* Portfolio KPI Summary Row */}
      {totalProjects > 0 && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Avg. Burn Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${avgBurnRate > 10 ? "text-red-600" : avgBurnRate > 5 ? "text-amber-600" : "text-green-600"}`}>
                {avgBurnRate}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Critical Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${criticalCount > 0 ? "text-red-600" : ""}`}>
                {criticalCount}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Warning Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${warningCount > 0 ? "text-amber-600" : ""}`}>
                {warningCount}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Healthy Projects</CardTitle>
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold ${totalProjects - criticalCount - warningCount === 0 ? "text-red-600" : "text-green-600"}`}>
                {totalProjects - criticalCount - warningCount}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Empty State */}
      {totalProjects === 0 && (
        <Card>
          <CardContent className="p-8 text-center space-y-3">
            <h2 className="text-lg font-medium">No projects yet</h2>
            <p className="text-sm text-muted-foreground">
              Create a project to start tracking margin, burn rate, and SLA risk.
            </p>
            <Link href="/projects/new">
              <Button>Create Your First Project</Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Project Risk Cards */}
      {totalProjects > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <Link key={project.projectId} href={`/projects/${project.projectId}`}>
              <Card className={`hover:bg-muted/50 transition-colors ${
                project.riskLevel === "red" ? "border-red-300 dark:border-red-700" :
                project.riskLevel === "amber" ? "border-amber-300 dark:border-amber-700" : ""
              }`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{project.clientName}</CardTitle>
                    {/* Risk Traffic Light */}
                    <span
                      className={`inline-flex h-3 w-3 rounded-full ${
                        project.riskLevel === "red" ? "bg-red-500" :
                        project.riskLevel === "amber" ? "bg-amber-500" :
                        "bg-green-500"
                      }`}
                      title={`${project.riskLevel} risk`}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* KPI mini-cards */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Margin</span>
                      <p className={`font-semibold ${
                        project.marginResult.marginPct != null && project.marginResult.marginPct < 0 ? "text-red-600" : ""
                      }`}>
                        {project.marginResult.marginPct != null ? `${project.marginResult.marginPct}%` : "N/A"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Burn Rate</span>
                      <p className={`font-semibold ${project.burnRatePct > 10 ? "text-red-600" : ""}`}>
                        {project.burnRatePct}%
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">SLA Exposure</span>
                      <p className={`font-semibold ${project.slaExposure.totalExposureCents > 0 ? "text-red-600" : ""}`}>
                        {project.slaExposure.totalExposureCents > 0
                          ? `$${(project.slaExposure.totalExposureCents / 100).toLocaleString("en-US")}`
                          : "$0"}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Monthly Burn</span>
                      <p className="font-semibold">
                        ${project.monthlyBurnCostDollars.toLocaleString("en-US")}
                      </p>
                    </div>
                  </div>

                  {/* Pending clauses badge */}
                  {pendingByProject[project.projectId] > 0 && (
                    <Link href={`/projects/${project.projectId}?tab=clauses`} className="block">
                      <span className="text-xs text-amber-600 font-medium">
                        ⚠ {pendingByProject[project.projectId]} clause{pendingByProject[project.projectId] > 1 ? "s" : ""} pending review
                      </span>
                    </Link>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

async function getDashboardData(): Promise<{ projects: DashboardKpi[]; pendingByProject: Record<string, number> }> {
  "use cache";
  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = createServerSupabase();

  // Fetch all projects
  const { data: projectRows } = await supabase.from("projects").select("*");
  if (!projectRows || projectRows.length === 0) return { projects: [], pendingByProject: {} };

  const projectIds = projectRows.map((p) => p.id);

  // Fetch all related data in parallel
  const [hoursRes, clausesRes, ticketsRes, pendingRes] = await Promise.all([
    supabase.from("engineering_hours").select("*").in("project_id", projectIds),
    supabase.from("sla_clauses").select("*").in("project_id", projectIds),
    supabase.from("tickets").select("*").in("project_id", projectIds),
    supabase.from("sla_clauses").select("project_id").eq("status", "extracted"),
  ]);

  // Index by project
  const hoursByProject = new Map<string, {project_id:string;work_date:string|Date;engineer:string;hours:number}[]>();
  (hoursRes.data ?? []).forEach((h: Record<string, unknown>) => {
    if (!hoursByProject.has(h.project_id as string)) hoursByProject.set(h.project_id as string, []);
    hoursByProject.get(h.project_id as string)!.push({
      project_id: h.project_id as string, work_date: h.work_date as string | Date, engineer: h.engineer as string, hours: Number(h.hours),
    });
  });

  const clausesByProject = new Map<string, {id:string;project_id:string;clause_text:string;penalty_rate_pct:number|null;status:"extracted"|"confirmed"|"rejected"}[]>();
  (clausesRes.data ?? []).forEach((c: Record<string, unknown>) => {
    if (!clausesByProject.has(c.project_id as string)) clausesByProject.set(c.project_id as string, []);
    clausesByProject.get(c.project_id as string)!.push({
      id: c.id as string, project_id: c.project_id as string, clause_text: c.clause_text as string,
      penalty_rate_pct: typeof c.penalty_rate_pct === "number" ? Number(c.penalty_rate_pct) : null, status: c.status as "extracted"|"confirmed"|"rejected",
    });
  });

  const ticketsByProject = new Map<string, {ticket_id:string;project_id:string;priority:string|null;status:string|null;created_at:string|Date;resolved_at:string|Date|null}[]>();
  (ticketsRes.data ?? []).forEach((t: Record<string, unknown>) => {
    if (!ticketsByProject.has(t.project_id as string)) ticketsByProject.set(t.project_id as string, []);
    ticketsByProject.get(t.project_id as string)!.push({
      ticket_id: t.ticket_id as string, project_id: t.project_id as string, priority: t.priority as string | null,
      status: t.status as string | null, created_at: t.created_at as string | Date, resolved_at: t.resolved_at as string | Date | null,
    });
  });

  const pendingByProject: Record<string, number> = {};
  (pendingRes.data ?? []).forEach((c: Record<string, unknown>) => {
    pendingByProject[c.project_id as string] = (pendingByProject[c.project_id as string] ?? 0) + 1;
  });

  // Build dashboard KPIs using the financial engine
  const { buildProjectDashboard } = await import("@/lib/financial-engine");
  const projects: DashboardKpi[] = projectRows.map((p: Record<string, unknown>) => {
    const project = {
      id: p.id as string, client_name: p.client_name as string, start_date: (p.start_date ?? new Date()) as string | Date,
      end_date: p.end_date as string | Date | null, budget_cents: Number(p.budget_cents),
      committed_hours: Number(p.committed_hours), hourly_rate_cents: Number(p.hourly_rate_cents),
    };
    return buildProjectDashboard(
      project,
      hoursByProject.get(p.id as string) ?? [],
      clausesByProject.get(p.id as string) ?? [],
      ticketsByProject.get(p.id as string) ?? []
    );
  });

  return { projects, pendingByProject };
}
