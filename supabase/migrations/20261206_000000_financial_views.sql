-- Migration: financial engine aggregation views
-- Provides pre-joined data for dashboard KPIs without LLM involvement.

-- View: hours by month per project
CREATE OR REPLACE VIEW v_project_hours_by_month AS
SELECT
  h.project_id,
  DATE_TRUNC('month', h.work_date)::DATE AS month,
  COUNT(*) AS entries,
  SUM(h.hours) AS total_hours,
  SUM(h.hours * p.hourly_rate_cents::numeric / 100) AS total_cost_usd
FROM engineering_hours h
JOIN projects p ON p.id = h.project_id
GROUP BY h.project_id, DATE_TRUNC('month', h.work_date)::DATE;

-- View: ticket stats per project (total, resolved, breached high-priority)
CREATE OR REPLACE VIEW v_project_ticket_stats AS
SELECT
  t.project_id,
  COUNT(*) AS total_tickets,
  COUNT(*) FILTER (WHERE t.status != 'open') AS resolved_tickets,
  COUNT(*) FILTER (WHERE t.priority IN ('P1', 'P2')) AS high_priority_tickets,
  COUNT(*) FILTER (WHERE t.priority IN ('P1', 'P2') AND t.status = 'resolved') AS breached_tickets
FROM tickets t
GROUP BY t.project_id;

-- View: confirmed SLA clauses per project with penalty details
CREATE OR REPLACE VIEW v_project_sla_clauses AS
SELECT
  s.project_id,
  COUNT(*) FILTER (WHERE s.status = 'confirmed') AS confirmed_count,
  SUM(s.penalty_rate_pct) FILTER (WHERE s.status = 'confirmed' AND s.penalty_rate_pct IS NOT NULL) AS total_penalty_rate_pct
FROM sla_clauses s
GROUP BY s.project_id;

-- View: full project financial summary (joins all aggregation views)
CREATE OR REPLACE VIEW v_project_financial_summary AS
SELECT
  p.id,
  p.client_name,
  p.start_date,
  p.end_date,
  p.budget_cents,
  p.committed_hours,
  p.hourly_rate_cents,
  COALESCE(h.total_hours, 0) AS actual_hours,
  COALESCE(h.total_cost_usd, 0) AS actual_cost_usd,
  CASE WHEN p.committed_hours > 0 THEN ROUND(COALESCE(h.total_hours, 0)::numeric / p.committed_hours * 100, 2) ELSE 0 END AS burn_rate_pct,
  COALESCE(ts.resolved_tickets, 0) AS resolved_tickets,
  COALESCE(ts.high_priority_tickets, 0) AS high_priority_tickets,
  COALESCE(ts.breached_tickets, 0) AS breached_tickets,
  COALESCE(sla.confirmed_count, 0) AS confirmed_sla_clauses,
  COALESCE(sla.total_penalty_rate_pct, 0) AS total_penalty_rate_pct
FROM projects p
LEFT JOIN (
  SELECT project_id, SUM(hours) AS total_hours, SUM(hours * hourly_rate_cents::numeric / 100) AS total_cost_usd
  FROM engineering_hours GROUP BY project_id
) h ON h.project_id = p.id
LEFT JOIN v_project_ticket_stats ts ON ts.project_id = p.id
LEFT JOIN v_project_sla_clauses sla ON sla.project_id = p.id;
