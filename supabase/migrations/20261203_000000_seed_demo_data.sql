-- Seed: synthetic demo dataset for public demos
-- Idempotent-safe via ON CONFLICT (id) DO NOTHING on every table.

-- seed_marker already created by migration 20261203_000000_seed_demo_data.sql (first run)
-- This INSERT is idempotent via ON CONFLICT.
INSERT INTO seed_marker (id, created_at) VALUES (1, now())
ON CONFLICT (id) DO UPDATE SET created_at = EXCLUDED.created_at;

-- Projects (fixed UUIDs for determinism + idempotency)
INSERT INTO projects (id, client_name, contract_reference, start_date, end_date, budget_cents, committed_hours, hourly_rate_cents) VALUES
  ('a0000000-0000-0000-0000-000000000001', 'Acme Corp', 'ACME-2026-001', '2026-09-01', '2027-03-01', 10000000, 500, 8000),
  ('a0000000-0000-0000-0000-000000000002', 'Globex Industries', 'GLBX-2026-010', '2026-08-01', '2027-02-01', 25000000, 1200, 9000),
  ('a0000000-0000-0000-0000-000000000003', 'Initech Solutions', 'INCH-2026-050', '2026-11-01', '2027-01-31', 6000000, 200, 7000)
ON CONFLICT (id) DO NOTHING;

-- Contracts
INSERT INTO contracts (id, project_id, storage_path) VALUES
  ('a0000000-0000-0000-0000-000000000101', 'a0000000-0000-0000-0000-000000000001', 'contracts/acme-corp-sla.pdf'),
  ('a0000000-0000-0000-0000-000000000102', 'a0000000-0000-0000-0000-000000000002', 'contracts/globex-industries-sla.pdf'),
  ('a0000000-0000-0000-0000-000000000103', 'a0000000-0000-0000-0000-000000000003', 'contracts/itech-solutions-sla.pdf')
ON CONFLICT (id) DO NOTHING;

-- SLA clauses (confirmed + one unconfirmed for Globex to test exclusion rule)
INSERT INTO sla_clauses (id, project_id, clause_text, response_time_target, resolution_time_target, penalty_rate_pct, status, confirmed_at) VALUES
  ('a0000000-0000-0000-0000-000000010001', 'a0000000-0000-0000-0000-000000000001', 'Response time within 4 hours for critical incidents (P1)', '4h', NULL, 5.00, 'confirmed', now()),
  ('a0000000-0000-0000-0000-000000010002', 'a0000000-0000-0000-0000-000000000001', 'Resolution within 24 hours for high-priority incidents (P2)', NULL, '24h', 3.00, 'confirmed', now()),
  ('a0000000-0000-0000-0000-000000010003', 'a0000000-0000-0000-0000-000000000002', '99.5% uptime SLA with 10% penalty per hour of downtime', NULL, NULL, 10.00, 'confirmed', now()),
  ('a0000000-0000-0000-0000-000000010004', 'a0000000-0000-0000-0000-000000000002', 'Monthly response time target: 8 hours for P3 tickets', '8h', NULL, 2.50, 'confirmed', now()),
  ('a0000000-0000-0000-0000-000000010005', 'a0000000-0000-0000-0000-000000000002', 'Quarterly resolution audit required (pending review)', NULL, '7d', 4.00, 'extracted', NULL),
  ('a0000000-0000-0000-0000-000000010006', 'a0000000-0000-0000-0000-000000000003', 'Response within 2 hours for critical outages', '2h', NULL, 8.00, 'confirmed', now())
ON CONFLICT (id) DO NOTHING;

-- Engineering hours
INSERT INTO engineering_hours (id, project_id, work_date, engineer, hours) VALUES
  ('a0000000-0000-0000-0000-000000100001', 'a0000000-0000-0000-0000-000000000001', '2026-09-01', 'A. Silva', 8),
  ('a0000000-0000-0000-0000-000000100002', 'a0000000-0000-0000-0000-000000000001', '2026-09-02', 'A. Silva', 7.5),
  ('a0000000-0000-0000-0000-000000100003', 'a0000000-0000-0000-0000-000000000001', '2026-10-01', 'B. Costa', 8),
  ('a0000000-0000-0000-0000-000000100004', 'a0000000-0000-0000-0000-000000000001', '2026-10-02', 'B. Costa', 7),
  ('a0000000-0000-0000-0000-000000100005', 'a0000000-0000-0000-0000-000000000001', '2026-11-01', 'A. Silva', 8),
  ('a0000000-0000-0000-0000-000000100006', 'a0000000-0000-0000-0000-000000000002', '2026-08-15', 'C. Patel', 9),
  ('a0000000-0000-0000-0000-000000100007', 'a0000000-0000-0000-0000-000000000002', '2026-09-01', 'C. Patel', 8),
  ('a0000000-0000-0000-0000-000000100008', 'a0000000-0000-0000-0000-000000000002', '2026-09-15', 'D. Nguyen', 8),
  ('a0000000-0000-0000-0000-000000100009', 'a0000000-0000-0000-0000-000000000002', '2026-10-01', 'C. Patel', 8),
  ('a0000000-0000-0000-0000-000000100010', 'a0000000-0000-0000-0000-000000000002', '2026-10-15', 'D. Nguyen', 7),
  ('a0000000-0000-0000-0000-000000100011', 'a0000000-0000-0000-0000-000000000002', '2026-11-01', 'C. Patel', 8),
  ('a0000000-0000-0000-0000-000000100012', 'a0000000-0000-0000-0000-000000000003', '2026-11-01', 'E. Torres', 8),
  ('a0000000-0000-0000-0000-000000100013', 'a0000000-0000-0000-0000-000000000003', '2026-11-15', 'E. Torres', 7),
  ('a0000000-0000-0000-0000-000000100014', 'a0000000-0000-0000-0000-000000000003', '2026-12-01', 'E. Torres', 8)
ON CONFLICT (id) DO NOTHING;

-- Tickets
INSERT INTO tickets (id, ticket_id, project_id, type, priority, status, created_at, resolved_at) VALUES
  ('a0000000-0000-0000-0000-000000200001', 'TKT-ACM-001', 'a0000000-0000-0000-0000-000000000001', 'incident', 'P1', 'resolved', '2026-09-15T10:00:00Z', '2026-09-15T14:30:00Z'),
  ('a0000000-0000-0000-0000-000000200002', 'TKT-ACM-002', 'a0000000-0000-0000-0000-000000000001', 'incident', 'P1', 'resolved', '2026-10-05T08:00:00Z', '2026-10-05T13:00:00Z'),
  ('a0000000-0000-0000-0000-000000200003', 'TKT-ACM-003', 'a0000000-0000-0000-0000-000000000001', 'incident', 'P2', 'resolved', '2026-10-20T14:00:00Z', '2026-10-22T10:00:00Z'),
  ('a0000000-0000-0000-0000-000000200004', 'TKT-ACM-004', 'a0000000-0000-0000-0000-000000000001', 'feature', 'P3', 'open', '2026-11-10T09:00:00Z', NULL),
  ('a0000000-0000-0000-0000-000000200005', 'TKT-GLB-001', 'a0000000-0000-0000-0000-000000000002', 'incident', 'P1', 'resolved', '2026-09-01T06:00:00Z', '2026-09-01T07:30:00Z'),
  ('a0000000-0000-0000-0000-000000200006', 'TKT-GLB-002', 'a0000000-0000-0000-0000-000000000002', 'incident', 'P1', 'resolved', '2026-09-20T12:00:00Z', '2026-09-20T14:00:00Z'),
  ('a0000000-0000-0000-0000-000000200007', 'TKT-GLB-003', 'a0000000-0000-0000-0000-000000000002', 'incident', 'P2', 'resolved', '2026-10-05T09:00:00Z', '2026-10-08T17:00:00Z'),
  ('a0000000-0000-0000-0000-000000200008', 'TKT-GLB-004', 'a0000000-0000-0000-0000-000000000002', 'incident', 'P3', 'open', '2026-11-01T15:00:00Z', NULL),
  ('a0000000-0000-0000-0000-000000200009', 'TKT-GLB-005', 'a0000000-0000-0000-0000-000000000002', 'feature', 'P3', 'open', '2026-11-15T10:00:00Z', NULL),
  ('a0000000-0000-0000-0000-000000200010', 'TKT-INCH-001', 'a0000000-0000-0000-0000-000000000003', 'incident', 'P2', 'resolved', '2026-11-20T11:00:00Z', '2026-11-20T14:00:00Z'),
  ('a0000000-0000-0000-0000-000000200011', 'TKT-INCH-002', 'a0000000-0000-0000-0000-000000000003', 'feature', 'P3', 'open', '2026-12-01T09:00:00Z', NULL)
ON CONFLICT (id) DO NOTHING;

-- Imports record
INSERT INTO imports (id, project_id, file_name, file_type, row_count) VALUES
  ('a0000000-0000-0000-0000-000000300001', 'a0000000-0000-0000-0000-000000000001', 'demo-hours-acme.csv', 'csv', 6),
  ('a0000000-0000-0000-0000-000000300002', 'a0000000-0000-0000-0000-000000000002', 'demo-hours-globex.csv', 'csv', 7),
  ('a0000000-0000-0000-0000-000000300003', 'a0000000-0000-0000-0000-000000000003', 'demo-hours-initech.csv', 'csv', 3),
  ('a0000000-0000-0000-0000-000000300004', 'a0000000-0000-0000-0000-000000000001', 'demo-tickets-acme.json', 'json', 4),
  ('a0000000-0000-0000-0000-000000300005', 'a0000000-0000-0000-0000-000000000002', 'demo-tickets-globex.json', 'json', 5),
  ('a0000000-0000-0000-0000-000000300006', 'a0000000-0000-0000-0000-000000000003', 'demo-tickets-initech.json', 'json', 2)
ON CONFLICT (id) DO NOTHING;

-- Mark seed as applied
INSERT INTO seed_marker (id, created_at) VALUES (1, now())
ON CONFLICT (id) DO UPDATE SET created_at = EXCLUDED.created_at;