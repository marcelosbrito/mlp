import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { buildProjectDashboard, type ProjectData, type HourRecord, type SlaClause, type TicketRecord } from "@/lib/financial-engine";

/**
 * GET /api/projects — List all projects with computed KPIs.
 */
export async function GET() {
  try {
    const supabase = createServerSupabase();

    // Fetch all projects
    const { data: projectRows, error: projectError } = await supabase
      .from("projects")
      .select("*");

    if (projectError) {
      return NextResponse.json({ error: projectError.message }, { status: 500 });
    }

    if (!projectRows || projectRows.length === 0) {
      return NextResponse.json([]);
    }

    const projectIds = projectRows.map((p) => p.id);

    // Fetch all hours, clauses, tickets in parallel
    const [hoursRes, clausesRes, ticketsRes] = await Promise.all([
      supabase.from("engineering_hours").select("*").in("project_id", projectIds),
      supabase.from("sla_clauses").select("*").in("project_id", projectIds),
      supabase.from("tickets").select("*").in("project_id", projectIds),
    ]);

    const hoursByProject = new Map<string, HourRecord[]>();
    (hoursRes.data ?? []).forEach((h) => {
      const key = h.project_id;
      if (!hoursByProject.has(key)) hoursByProject.set(key, []);
      hoursByProject.get(key)!.push({
        project_id: h.project_id,
        work_date: h.work_date,
        engineer: h.engineer,
        hours: Number(h.hours),
      });
    });

    const clausesByProject = new Map<string, SlaClause[]>();
    (clausesRes.data ?? []).forEach((c) => {
      const key = c.project_id;
      if (!clausesByProject.has(key)) clausesByProject.set(key, []);
      clausesByProject.get(key)!.push({
        id: c.id,
        project_id: c.project_id,
        clause_text: c.clause_text,
        penalty_rate_pct: c.penalty_rate_pct ? Number(c.penalty_rate_pct) : null,
        status: c.status,
      });
    });

    const ticketsByProject = new Map<string, TicketRecord[]>();
    (ticketsRes.data ?? []).forEach((t) => {
      const key = t.project_id;
      if (!ticketsByProject.has(key)) ticketsByProject.set(key, []);
      ticketsByProject.get(key)!.push({
        ticket_id: t.ticket_id,
        project_id: t.project_id,
        priority: t.priority,
        status: t.status,
        created_at: t.created_at,
        resolved_at: t.resolved_at,
      });
    });

    // Build dashboard KPIs for each project (includes burn rate, margin, risk)
    const projects = (projectRows as Array<{
      id: string; client_name: string; start_date: string | null; end_date: string | null;
      budget_cents: number; committed_hours: number; hourly_rate_cents: number; contract_reference?: string | null;
    }>).map((p) => {
      const project: ProjectData = {
        id: p.id,
        client_name: p.client_name,
        start_date: p.start_date ?? new Date(),
        end_date: p.end_date,
        budget_cents: Number(p.budget_cents),
        committed_hours: Number(p.committed_hours),
        hourly_rate_cents: Number(p.hourly_rate_cents),
      };

      const hours = hoursByProject.get(p.id) ?? [];
      const clauses = clausesByProject.get(p.id) ?? [];
      const tickets = ticketsByProject.get(p.id) ?? [];

      const kpi = buildProjectDashboard(project, hours, clauses, tickets);

      // Merge original project fields with KPI results so the page can display all data
      return {
        id: p.id,
        client_name: p.client_name,
        contract_reference: (p.contract_reference as string) ?? "",
        budget_cents: Number(p.budget_cents),
        committed_hours: Number(p.committed_hours),
        hourly_rate_cents: Number(p.hourly_rate_cents),
        burnRatePct: kpi.burnRatePct,
        monthlyBurnCostDollars: kpi.monthlyBurnCostDollars,
        marginResult: kpi.marginResult,
        slaExposure: kpi.slaExposure,
        riskLevel: kpi.riskLevel,
      };
    });

    return NextResponse.json(projects);
  } catch (err) {
    console.error("[api/projects] Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
