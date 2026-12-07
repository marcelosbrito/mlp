import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { buildProjectDashboard, type ProjectData, type HourRecord, type SlaClause, type TicketRecord } from '@/lib/financial-engine';

/**
 * GET /api/projects/[id] — Returns financial KPIs for a single project.
 * Includes audit inputs (intermediate values) for traceability.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: 'Missing project ID' }, { status: 400 });
  }

  try {
    const supabase = createServerSupabase();

    // Fetch project data
    const { data: projectRows, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', id)
      .single();

    if (projectError || !projectRows) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Fetch engineering hours
    const { data: hourRows, error: hoursError } = await supabase
      .from('engineering_hours')
      .select('*')
      .eq('project_id', id);

    if (hoursError) {
      return NextResponse.json({ error: hoursError.message }, { status: 500 });
    }

    // Fetch SLA clauses
    const { data: clauseRows, error: clauseError } = await supabase
      .from('sla_clauses')
      .select('*')
      .eq('project_id', id);

    if (clauseError) {
      return NextResponse.json({ error: clauseError.message }, { status: 500 });
    }

    // Fetch tickets
    const { data: ticketRows, error: ticketError } = await supabase
      .from('tickets')
      .select('*')
      .eq('project_id', id);

    if (ticketError) {
      return NextResponse.json({ error: ticketError.message }, { status: 500 });
    }

    // Build dashboard KPI using deterministic engine
    const project: ProjectData = {
      id: projectRows.id,
      client_name: projectRows.client_name,
      start_date: projectRows.start_date,
      end_date: projectRows.end_date,
      budget_cents: Number(projectRows.budget_cents),
      committed_hours: Number(projectRows.committed_hours),
      hourly_rate_cents: Number(projectRows.hourly_rate_cents),
    };

    const hours: HourRecord[] = (hourRows ?? []).map((h) => ({
      project_id: h.project_id,
      work_date: h.work_date,
      engineer: h.engineer,
      hours: Number(h.hours),
    }));

    const clauses: SlaClause[] = (clauseRows ?? []).map((c) => ({
      id: c.id,
      project_id: c.project_id,
      clause_text: c.clause_text,
      penalty_rate_pct: c.penalty_rate_pct ? Number(c.penalty_rate_pct) : null,
      status: c.status,
    }));

    const tickets: TicketRecord[] = (ticketRows ?? []).map((t) => ({
      ticket_id: t.ticket_id,
      project_id: t.project_id,
      priority: t.priority,
      status: t.status,
      created_at: t.created_at,
      resolved_at: t.resolved_at,
    }));

    const dashboard = buildProjectDashboard(project, hours, clauses, tickets);

    return NextResponse.json({ project: dashboard });
  } catch (err) {
    console.error('[api/projects/[id]] Error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
