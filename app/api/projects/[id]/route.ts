import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { buildProjectDashboard, type ProjectData, type HourRecord, type SlaClause, type TicketRecord } from '@/lib/financial-engine';

/**
 * PATCH /api/projects/[id] — Update project commercial baseline.
 * Accepts budget_cents, committed_hours, hourly_rate_cents only.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: 'Missing project ID' }, { status: 400 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  // Validate updatable fields only (per D3)
  const errors: Record<string, string> = {};

  if (body.budget_cents !== undefined && (Number(body.budget_cents) <= 0)) {
    errors.budget_cents = 'Budget must be a positive number (in cents)';
  }
  if (body.hourly_rate_cents !== undefined && (Number(body.hourly_rate_cents) <= 0)) {
    errors.hourly_rate_cents = 'Hourly rate must be a positive number (in cents)';
  }

  // committed_hours is optional and can be omitted; coerce to 0 if provided but falsy
  if (body.committed_hours !== undefined && Number(body.committed_hours) < 0) {
    errors.committed_hours = 'Committed hours must be zero or positive';
  }

  // SLA fields are optional
  if (body.penalty_rate_pct !== undefined && body.penalty_rate_pct !== null) {
    const pr = Number(body.penalty_rate_pct);
    if (pr < 0 || pr > 100) {
      errors.penalty_rate_pct = 'Penalty rate must be between 0 and 100';
    }
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  const supabase = createServerSupabase();

  // Build update object — only include fields that were actually provided
  const updates: Record<string, unknown> = {};
  if (body.budget_cents !== undefined) updates.budget_cents = Number(body.budget_cents);
  if (body.committed_hours !== undefined) updates.committed_hours = Number(body.committed_hours);
  if (body.hourly_rate_cents !== undefined) updates.hourly_rate_cents = Number(body.hourly_rate_cents);
  if (body.response_time_target !== undefined && body.response_time_target !== null) updates.response_time_target = String(body.response_time_target).trim();
  if (body.resolution_time_target !== undefined && body.resolution_time_target !== null) updates.resolution_time_target = String(body.resolution_time_target).trim();
  if (body.penalty_rate_pct !== undefined && body.penalty_rate_pct !== null) updates.penalty_rate_pct = Number(body.penalty_rate_pct);

  const { data, error } = await supabase
    .from('projects')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }

  return NextResponse.json(data, { status: 200 });
}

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
