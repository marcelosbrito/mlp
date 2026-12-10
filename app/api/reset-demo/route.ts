import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';

/**
 * POST /api/reset-demo — Truncates all seedable tables and re-inserts the synthetic demo dataset.
 * Idempotent: calling multiple times produces identical database state (fixed UUIDs).
 */
export async function POST() {
  try {
    const supabase = createServerSupabase();

    // Truncate all seedable tables in dependency order (child → parent)
    await supabase.from('imports').delete().gt('id', 0);
    await supabase.from('tickets').delete().gt('id', 0);
    await supabase.from('engineering_hours').delete().gt('id', 0);
    await supabase.from('sla_clauses').delete().gt('id', 0);
    await supabase.from('contracts').delete().gt('id', 0);
    await supabase.from('projects').delete().gt('id', 0);

    // Re-insert seed data using fixed UUIDs (same scheme as existing migration)
    const now = new Date().toISOString();

    // Projects — 4 fictional CX integrator scenarios
    const { error: projErr } = await supabase.from('projects').insert([
      { id: 'b0000000-0000-0000-0000-000000000001', client_name: 'Meridian Communications', contract_reference: 'MERIDIAN-2026-001', start_date: '2026-04-01', end_date: '2027-04-01', budget_cents: 800000000, committed_hours: 400, hourly_rate_cents: 7500 },
      { id: 'b0000000-0000-0000-0000-000000000002', client_name: 'NexusTel Solutions', contract_reference: 'NEXTEL-2026-015', start_date: '2026-03-01', end_date: '2027-09-01', budget_cents: 1200000000, committed_hours: 800, hourly_rate_cents: 9500 },
      { id: 'b0000000-0000-0000-0000-000000000003', client_name: 'ApexConnect Systems', contract_reference: 'APEXCONN-2026-042', start_date: '2026-05-01', end_date: '2027-05-01', budget_cents: 500000000, committed_hours: 300, hourly_rate_cents: 8500 },
      { id: 'b0000000-0000-0000-0000-000000000004', client_name: 'VeloCloud Partners', contract_reference: 'VELOCLD-2026-088', start_date: '2026-06-01', end_date: '2027-12-01', budget_cents: 1500000000, committed_hours: 600, hourly_rate_cents: 9000 },
    ]);
    if (projErr) throw projErr;

    // Contracts
    const { error: ctrErr } = await supabase.from('contracts').insert([
      { id: 'b0000000-0000-0000-0000-000000000101', project_id: 'b0000000-0000-0000-0000-000000000001', storage_path: 'contracts/meridian-comms-sla.pdf' },
      { id: 'b0000000-0000-0000-0000-000000000102', project_id: 'b0000000-0000-0000-0000-000000000002', storage_path: 'contracts/nex-tel-sla.pdf' },
      { id: 'b0000000-0000-0000-0000-000000000103', project_id: 'b0000000-0000-0000-0000-000000000003', storage_path: 'contracts/apexconn-sla.pdf' },
      { id: 'b0000000-0000-0000-0000-000000000104', project_id: 'b0000000-0000-0000-0000-000000000004', storage_path: 'contracts/velocloud-sla.pdf' },
    ]);
    if (ctrErr) throw ctrErr;

    // SLA clauses — confirmed + one extracted for each project
    const { error: clauseErr } = await supabase.from('sla_clauses').insert([
      // Project 1: Meridian (Healthy) — 2 confirmed, moderate penalties
      { id: 'b0000000-0000-0000-0000-000000010001', project_id: 'b0000000-0000-0000-0000-000000000001', clause_text: 'P1 critical incidents: response within 2 hours, resolution within 8 hours', response_time_target: '2h', resolution_time_target: '8h', penalty_rate_pct: 5.00, status: 'confirmed' as const, confirmed_at: now },
      { id: 'b0000000-0000-0000-0000-000000010002', project_id: 'b0000000-0000-0000-0000-000000000001', clause_text: 'P2 high-priority incidents: resolution within 24 hours', response_time_target: null, resolution_time_target: '24h', penalty_rate_pct: 3.00, status: 'confirmed' as const, confirmed_at: now },
      // Project 2: NexusTel (Scope Creep) — 3 confirmed
      { id: 'b0000000-0000-0000-0000-000000010003', project_id: 'b0000000-0000-0000-0000-000000000002', clause_text: 'P1 outages: response within 1 hour, resolution within 4 hours', response_time_target: '1h', resolution_time_target: '4h', penalty_rate_pct: 8.00, status: 'confirmed' as const, confirmed_at: now },
      { id: 'b0000000-0000-0000-0000-000000010004', project_id: 'b0000000-0000-0000-0000-000000000002', clause_text: 'P2 incidents: resolution within 12 hours', response_time_target: null, resolution_time_target: '12h', penalty_rate_pct: 5.00, status: 'confirmed' as const, confirmed_at: now },
      { id: 'b0000000-0000-0000-0000-000000010005', project_id: 'b0000000-0000-0000-0000-000000000002', clause_text: 'Monthly uptime target: 99.7% with 3% penalty per 0.1% shortfall', response_time_target: null, resolution_time_target: null, penalty_rate_pct: 3.00, status: 'confirmed' as const, confirmed_at: now },
      // Project 3: ApexConnect (Margin Erosion) — 1 confirmed
      { id: 'b0000000-0000-0000-0000-000000010006', project_id: 'b0000000-0000-0000-0000-000000000003', clause_text: 'P2 resolution within 16 hours; 4% penalty per breach', response_time_target: null, resolution_time_target: '16h', penalty_rate_pct: 4.00, status: 'confirmed' as const, confirmed_at: now },
      // Project 4: VeloCloud (Critical SLA) — 3 confirmed with HIGH penalties
      { id: 'b0000000-0000-0000-0000-000000010007', project_id: 'b0000000-0000-0000-0000-000000000004', clause_text: 'P1 critical service outage: response within 30 minutes, resolution within 2 hours — 12% penalty per breach', response_time_target: '30m', resolution_time_target: '2h', penalty_rate_pct: 12.00, status: 'confirmed' as const, confirmed_at: now },
      { id: 'b0000000-0000-0000-0000-000000010008', project_id: 'b0000000-0000-0000-0000-000000000004', clause_text: 'P2 major incident: resolution within 6 hours — 8% penalty per breach', response_time_target: null, resolution_time_target: '6h', penalty_rate_pct: 8.00, status: 'confirmed' as const, confirmed_at: now },
      { id: 'b0000000-0000-0000-0000-000000010009', project_id: 'b0000000-0000-0000-0000-000000000004', clause_text: 'Monthly SLA compliance report required; 5% penalty for late delivery', response_time_target: null, resolution_time_target: null, penalty_rate_pct: 5.00, status: 'confirmed' as const, confirmed_at: now },
    ]);
    if (clauseErr) throw clauseErr;

    // Engineering hours — realistic patterns per scenario
    const { error: hrsErr } = await supabase.from('engineering_hours').insert([
      // Project 1: Meridian — steady ~7% burn rate over 8 months
      { id: 'b0000000-0000-0000-0000-000000100001', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-04-15', engineer: 'R. Almeida', hours: 8 },
      { id: 'b0000000-0000-0000-0000-000000100002', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-05-10', engineer: 'R. Almeida', hours: 7 },
      { id: 'b0000000-0000-0000-0000-000000100003', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-06-20', engineer: 'S. Nakamura', hours: 8 },
      { id: 'b0000000-0000-0000-0000-000000100004', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-07-15', engineer: 'S. Nakamura', hours: 7 },
      { id: 'b0000000-0000-0000-0000-000000100005', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-08-10', engineer: 'R. Almeida', hours: 8 },
      { id: 'b0000000-0000-0000-0000-000000100006', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-09-05', engineer: 'S. Nakamura', hours: 7 },
      { id: 'b0000000-0000-0000-0000-000000100007', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-10-15', engineer: 'R. Almeida', hours: 8 },
      { id: 'b0000000-0000-0000-0000-000000100008', project_id: 'b0000000-0000-0000-0000-000000000001', work_date: '2026-11-10', engineer: 'S. Nakamura', hours: 7 },
      // Project 2: NexusTel — heavy usage, ~28% burn rate (approaching budget exhaustion)
      { id: 'b0000000-0000-0000-0000-000000100009', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-03-15', engineer: 'T. Okonkwo', hours: 10 },
      { id: 'b0000000-0000-0000-0000-000000100010', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-04-10', engineer: 'T. Okonkwo', hours: 9 },
      { id: 'b0000000-0000-0000-0000-000000100011', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-05-08', engineer: 'L. Chen', hours: 10 },
      { id: 'b0000000-0000-0000-0000-000000100012', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-06-12', engineer: 'L. Chen', hours: 9 },
      { id: 'b0000000-0000-0000-0000-000000100013', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-07-15', engineer: 'T. Okonkwo', hours: 10 },
      { id: 'b0000000-0000-0000-0000-000000100014', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-08-10', engineer: 'L. Chen', hours: 9 },
      { id: 'b0000000-0000-0000-0000-000000100015', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-09-08', engineer: 'T. Okonkwo', hours: 10 },
      { id: 'b0000000-0000-0000-0000-000000100016', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-10-12', engineer: 'L. Chen', hours: 9 },
      { id: 'b0000000-0000-0000-0000-000000100017', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-11-05', engineer: 'T. Okonkwo', hours: 10 },
      { id: 'b0000000-0000-0000-0000-000000100018', project_id: 'b0000000-0000-0000-0000-000000000002', work_date: '2026-11-20', engineer: 'L. Chen', hours: 9 },
      // Project 3: ApexConnect — senior engineers, ~60% burn rate in 7 months
      { id: 'b0000000-0000-0000-0000-000000100019', project_id: 'b0000000-0000-0000-0000-000000000003', work_date: '2026-05-15', engineer: 'M. Vasquez (Sr.)', hours: 12 },
      { id: 'b0000000-0000-0000-0000-000000100020', project_id: 'b0000000-0000-0000-0000-000000000003', work_date: '2026-06-10', engineer: 'M. Vasquez (Sr.)', hours: 11 },
      { id: 'b0000000-0000-0000-0000-000000100021', project_id: 'b0000000-0000-0000-0000-000000000003', work_date: '2026-07-08', engineer: 'P. Johansson (Sr.)', hours: 12 },
      { id: 'b0000000-0000-0000-0000-000000100022', project_id: 'b0000000-0000-0000-0000-000000000003', work_date: '2026-08-12', engineer: 'P. Johansson (Sr.)', hours: 11 },
      { id: 'b0000000-0000-0000-0000-000000100023', project_id: 'b0000000-0000-0000-0000-000000000003', work_date: '2026-09-05', engineer: 'M. Vasquez (Sr.)', hours: 12 },
      { id: 'b0000000-0000-0000-0000-000000100024', project_id: 'b0000000-0000-0000-0000-000000000003', work_date: '2026-10-10', engineer: 'P. Johansson (Sr.)', hours: 11 },
      { id: 'b0000000-0000-0000-0000-000000100025', project_id: 'b0000000-0000-0000-0000-000000000003', work_date: '2026-11-08', engineer: 'M. Vasquez (Sr.)', hours: 12 },
      // Project 4: VeloCloud — moderate usage, SLA breaches are the dominant risk
      { id: 'b0000000-0000-0000-0000-000000100026', project_id: 'b0000000-0000-0000-0000-000000000004', work_date: '2026-06-15', engineer: 'K. Adebayo', hours: 8 },
      { id: 'b0000000-0000-0000-0000-000000100027', project_id: 'b0000000-0000-0000-0000-000000000004', work_date: '2026-07-10', engineer: 'K. Adebayo', hours: 8 },
      { id: 'b0000000-0000-0000-0000-000000100028', project_id: 'b0000000-0000-0000-0000-000000000004', work_date: '2026-08-08', engineer: 'D. Petrov', hours: 9 },
      { id: 'b0000000-0000-0000-0000-000000100029', project_id: 'b0000000-0000-0000-0000-000000000004', work_date: '2026-09-12', engineer: 'D. Petrov', hours: 8 },
      { id: 'b0000000-0000-0000-0000-000000100030', project_id: 'b0000000-0000-0000-0000-000000000004', work_date: '2026-10-15', engineer: 'K. Adebayo', hours: 9 },
      { id: 'b0000000-0000-0000-0000-000000100031', project_id: 'b0000000-0000-0000-0000-000000000004', work_date: '2026-11-10', engineer: 'D. Petrov', hours: 8 },
    ]);
    if (hrsErr) throw hrsErr;

    // Tickets — realistic patterns per scenario
    const { error: tktErr } = await supabase.from('tickets').insert([
      // Project 1: Meridian — mostly P3/P4, only 1 minor P2 breach
      { id: 'b0000000-0000-0000-0000-000000200001', ticket_id: 'TKT-MER-001', project_id: 'b0000000-0000-0000-0000-000000000001', type: 'incident', priority: 'P3', status: 'resolved', created_at: '2026-05-20T09:00:00Z', resolved_at: '2026-05-21T14:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200002', ticket_id: 'TKT-MER-002', project_id: 'b0000000-0000-0000-0000-000000000001', type: 'incident', priority: 'P4', status: 'resolved', created_at: '2026-07-08T14:00:00Z', resolved_at: '2026-07-09T10:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200003', ticket_id: 'TKT-MER-003', project_id: 'b0000000-0000-0000-0000-000000000001', type: 'incident', priority: 'P2', status: 'resolved', created_at: '2026-09-15T11:00:00Z', resolved_at: '2026-09-16T08:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200004', ticket_id: 'TKT-MER-004', project_id: 'b0000000-0000-0000-0000-000000000001', type: 'feature', priority: 'P3', status: 'open', created_at: '2026-11-20T10:00:00Z', resolved_at: null },
      // Project 2: NexusTel — scope creep pattern (feature requests disguised as incidents)
      { id: 'b0000000-0000-0000-0000-000000200005', ticket_id: 'TKT-NXT-001', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'incident', priority: 'P1', status: 'resolved', created_at: '2026-04-05T08:00:00Z', resolved_at: '2026-04-05T12:30:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200006', ticket_id: 'TKT-NXT-002', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'incident', priority: 'P1', status: 'resolved', created_at: '2026-05-18T14:00:00Z', resolved_at: '2026-05-19T09:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200007', ticket_id: 'TKT-NXT-003', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'feature', priority: 'P3', status: 'resolved', created_at: '2026-06-10T09:00:00Z', resolved_at: '2026-07-05T17:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200008', ticket_id: 'TKT-NXT-004', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'feature', priority: 'P3', status: 'resolved', created_at: '2026-07-15T10:00:00Z', resolved_at: '2026-08-10T14:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200009', ticket_id: 'TKT-NXT-005', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'feature', priority: 'P3', status: 'resolved', created_at: '2026-08-20T11:00:00Z', resolved_at: '2026-09-15T16:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200010', ticket_id: 'TKT-NXT-006', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'incident', priority: 'P2', status: 'resolved', created_at: '2026-09-10T08:30:00Z', resolved_at: '2026-09-12T15:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200011', ticket_id: 'TKT-NXT-007', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'feature', priority: 'P3', status: 'resolved', created_at: '2026-10-05T09:00:00Z', resolved_at: '2026-10-28T12:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200012', ticket_id: 'TKT-NXT-008', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'feature', priority: 'P3', status: 'open', created_at: '2026-11-15T14:00:00Z', resolved_at: null },
      { id: 'b0000000-0000-0000-0000-000000200013', ticket_id: 'TKT-NXT-009', project_id: 'b0000000-0000-0000-0000-000000000002', type: 'feature', priority: 'P3', status: 'open', created_at: '2026-11-25T10:00:00Z', resolved_at: null },
      // Project 3: ApexConnect — moderate incidents, margin is the primary risk driver
      { id: 'b0000000-0000-0000-0000-000000200014', ticket_id: 'TKT-APEX-001', project_id: 'b0000000-0000-0000-0000-000000000003', type: 'incident', priority: 'P2', status: 'resolved', created_at: '2026-06-20T10:00:00Z', resolved_at: '2026-06-22T14:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200015', ticket_id: 'TKT-APEX-002', project_id: 'b0000000-0000-0000-0000-000000000003', type: 'incident', priority: 'P2', status: 'resolved', created_at: '2026-08-15T09:00:00Z', resolved_at: '2026-08-17T11:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200016', ticket_id: 'TKT-APEX-003', project_id: 'b0000000-0000-0000-0000-000000000003', type: 'incident', priority: 'P3', status: 'resolved', created_at: '2026-10-01T14:00:00Z', resolved_at: '2026-10-03T09:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200017', ticket_id: 'TKT-APEX-004', project_id: 'b0000000-0000-0000-0000-000000000003', type: 'feature', priority: 'P3', status: 'open', created_at: '2026-11-18T11:00:00Z', resolved_at: null },
      // Project 4: VeloCloud — SLA breach pattern (numerous P1/P2 with poor resolution)
      { id: 'b0000000-0000-0000-0000-000000200018', ticket_id: 'TKT-VLC-001', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P1', status: 'resolved', created_at: '2026-07-01T03:00:00Z', resolved_at: '2026-07-01T08:30:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200019', ticket_id: 'TKT-VLC-002', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P1', status: 'resolved', created_at: '2026-07-25T22:00:00Z', resolved_at: '2026-07-26T06:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200020', ticket_id: 'TKT-VLC-003', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P1', status: 'resolved', created_at: '2026-08-15T14:00:00Z', resolved_at: '2026-08-16T02:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200021', ticket_id: 'TKT-VLC-004', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P2', status: 'resolved', created_at: '2026-08-30T10:00:00Z', resolved_at: '2026-09-01T16:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200022', ticket_id: 'TKT-VLC-005', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P1', status: 'resolved', created_at: '2026-09-20T08:00:00Z', resolved_at: '2026-09-20T18:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200023', ticket_id: 'TKT-VLC-006', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P2', status: 'resolved', created_at: '2026-10-05T15:00:00Z', resolved_at: '2026-10-07T09:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200024', ticket_id: 'TKT-VLC-007', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P1', status: 'resolved', created_at: '2026-10-28T06:00:00Z', resolved_at: '2026-10-28T14:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200025', ticket_id: 'TKT-VLC-008', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P2', status: 'resolved', created_at: '2026-11-10T12:00:00Z', resolved_at: '2026-11-12T08:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200026', ticket_id: 'TKT-VLC-009', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'incident', priority: 'P3', status: 'resolved', created_at: '2026-11-15T09:00:00Z', resolved_at: '2026-11-16T14:00:00Z' },
      { id: 'b0000000-0000-0000-0000-000000200027', ticket_id: 'TKT-VLC-010', project_id: 'b0000000-0000-0000-0000-000000000004', type: 'feature', priority: 'P3', status: 'open', created_at: '2026-11-25T11:00:00Z', resolved_at: null },
    ]);
    if (tktErr) throw tktErr;

    // Imports records
    const { error: impErr } = await supabase.from('imports').insert([
      { id: 'b0000000-0000-0000-0000-000000300001', project_id: 'b0000000-0000-0000-0000-000000000001', file_name: 'demo-hours-meridian.csv', file_type: 'csv', row_count: 8 },
      { id: 'b0000000-0000-0000-0000-000000300002', project_id: 'b0000000-0000-0000-0000-000000000001', file_name: 'demo-tickets-meridian.json', file_type: 'json', row_count: 4 },
      { id: 'b0000000-0000-0000-0000-000000300003', project_id: 'b0000000-0000-0000-0000-000000000002', file_name: 'demo-hours-nex-tel.csv', file_type: 'csv', row_count: 10 },
      { id: 'b0000000-0000-0000-0000-000000300004', project_id: 'b0000000-0000-0000-0000-000000000002', file_name: 'demo-tickets-nex-tel.json', file_type: 'json', row_count: 9 },
      { id: 'b0000000-0000-0000-0000-000000300005', project_id: 'b0000000-0000-0000-0000-000000000003', file_name: 'demo-hours-apexconn.csv', file_type: 'csv', row_count: 7 },
      { id: 'b0000000-0000-0000-0000-000000300006', project_id: 'b0000000-0000-0000-0000-000000000003', file_name: 'demo-tickets-apexconn.json', file_type: 'json', row_count: 4 },
      { id: 'b0000000-0000-0000-0000-000000300007', project_id: 'b0000000-0000-0000-0000-000000000004', file_name: 'demo-hours-velocloud.csv', file_type: 'csv', row_count: 6 },
      { id: 'b0000000-0000-0000-0000-000000300008', project_id: 'b0000000-0000-0000-0000-000000000004', file_name: 'demo-tickets-velocloud.json', file_type: 'json', row_count: 10 },
    ]);
    if (impErr) throw impErr;

    // Reset seed marker
    await supabase.from('seed_marker').upsert({ id: 1, created_at: now });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[api/reset-demo] Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
