import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { buildProjectDashboard, type ProjectData, type HourRecord, type SlaClause, type TicketRecord } from "@/lib/financial-engine";

/**
 * POST /api/projects — Create a new project.
 */
export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  // Validate required fields (per spec: client_name, start_date, budget_cents, hourly_rate_cents)
  const errors: Record<string, string> = {};

  if (!body.client_name || !String(body.client_name).trim()) {
    errors.client_name = "Client name is required";
  }
  if (!body.start_date) {
    errors.start_date = "Start date is required";
  }
  if (body.budget_cents === undefined || body.budget_cents === null || Number(body.budget_cents) <= 0) {
    errors.budget_cents = "Budget must be a positive number (in cents)";
  }
  if (body.hourly_rate_cents === undefined || body.hourly_rate_cents === null || Number(body.hourly_rate_cents) <= 0) {
    errors.hourly_rate_cents = "Hourly rate must be a positive number (in cents)";
  }

  // Optional fields — coerce to safe defaults if provided but falsy
  const committedHours = body.committed_hours !== undefined ? Number(body.committed_hours) : 0;
  if (committedHours < 0) {
    errors.committed_hours = "Committed hours must be zero or positive";
  }

  // Optional SLA fields
  const penaltyRatePct = body.penalty_rate_pct !== undefined && body.penalty_rate_pct !== null ? Number(body.penalty_rate_pct) : null;
  if (penaltyRatePct !== null && (penaltyRatePct < 0 || penaltyRatePct > 100)) {
    errors.penalty_rate_pct = "Penalty rate must be between 0 and 100";
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  const supabase = createServerSupabase();

  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      client_name: String(body.client_name).trim(),
      contract_reference: body.contract_reference ? String(body.contract_reference) : null,
      start_date: body.start_date,
      end_date: body.end_date || null,
      budget_cents: Number(body.budget_cents),
      committed_hours: committedHours,
      hourly_rate_cents: Number(body.hourly_rate_cents),
      response_time_target: body.response_time_target ? String(body.response_time_target).trim() : null,
      resolution_time_target: body.resolution_time_target ? String(body.resolution_time_target).trim() : null,
      penalty_rate_pct: penaltyRatePct,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!project) {
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }

  // Return the created project with computed KPIs (no hours/clauses/tickets yet → all zero)
  const projectData: ProjectData = {
    id: project.id,
    client_name: project.client_name,
    start_date: project.start_date,
    end_date: project.end_date,
    budget_cents: Number(project.budget_cents),
    committed_hours: Number(project.committed_hours),
    hourly_rate_cents: Number(project.hourly_rate_cents),
  };

  const kpi = buildProjectDashboard(projectData, [], [], []);

  return NextResponse.json({ ...project, ...kpi }, { status: 201 });
}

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
