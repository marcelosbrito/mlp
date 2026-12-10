-- Seed Script: Synthetic demo dataset for AI SLA & Margin Leakage Predictor
-- Idempotent-safe via ON CONFLICT (id) DO NOTHING on every table.
-- Contains 4 realistic CX integrator project scenarios:
--   1. Healthy Project     — green risk, low burn rate, healthy margin
--   2. Hidden Scope Creep — red risk, feature requests disguised as incidents
--   3. Margin Erosion      — red risk, senior hour overruns exceed budget
--   4. Critical SLA        — red risk, high P1/P2 breach rate with steep penalties

-- Seed marker for idempotent seeding
INSERT INTO seed_marker (id, created_at) VALUES (1, now())
ON CONFLICT (id) DO UPDATE SET created_at = EXCLUDED.created_at;

-- ============================================================================
-- PROJECT 1: Healthy Project — "Meridian Communications"
-- Green risk. Low burn rate (~7%), healthy margin (~35%), minimal SLA exposure.
-- Budget: $8,000,000 | Committed: 400 hrs | Rate: $75/hr ($7,500/mo)
-- ============================================================================

INSERT INTO projects (id, client_name, contract_reference, start_date, end_date, budget_cents, committed_hours, hourly_rate_cents) VALUES
  ('b0000000-0000-0000-0000-000000000001', 'Meridian Communications', 'MERIDIAN-2026-001', '2026-04-01', '2027-04-01', 800000000, 400, 7500)
ON CONFLICT (id) DO NOTHING;

INSERT INTO contracts (id, project_id, storage_path) VALUES
  ('b0000000-0000-0000-0000-000000000101', 'b0000000-0000-0000-0000-000000000001', 'contracts/meridian-comms-sla.pdf')
ON CONFLICT (id) DO NOTHING;

-- SLA clauses: 2 confirmed, moderate penalty rates but low breach history
INSERT INTO sla_clauses (id, project_id, clause_text, response_time_target, resolution_time_target, penalty_rate_pct, status, confirmed_at) VALUES
  ('b0000000-0000-0000-0000-000000010001', 'b0000000-0000-0000-0000-000000000001', 'P1 critical incidents: response within 2 hours, resolution within 8 hours', '2h', '8h', 5.00, 'confirmed', now()),
  ('b0000000-0000-0000-0000-000000010002', 'b0000000-0000-0000-0000-000000000001', 'P2 high-priority incidents: resolution within 24 hours', NULL, '24h', 3.00, 'confirmed', now())
ON CONFLICT (id) DO NOTHING;

-- Engineering hours: steady, well within committed budget (~7% burn rate over ~8 months)
INSERT INTO engineering_hours (id, project_id, work_date, engineer, hours) VALUES
  ('b0000000-0000-0000-0000-000000100001', 'b0000000-0000-0000-0000-000000000001', '2026-04-15', 'R. Almeida', 8),
  ('b0000000-0000-0000-0000-000000100002', 'b0000000-0000-0000-0000-000000000001', '2026-05-10', 'R. Almeida', 7),
  ('b0000000-0000-0000-0000-000000100003', 'b0000000-0000-0000-0000-000000000001', '2026-06-20', 'S. Nakamura', 8),
  ('b0000000-0000-0000-0000-000000100004', 'b0000000-0000-0000-0000-000000000001', '2026-07-15', 'S. Nakamura', 7),
  ('b0000000-0000-0000-0000-000000100005', 'b0000000-0000-0000-0000-000000000001', '2026-08-10', 'R. Almeida', 8),
  ('b0000000-0000-0000-0000-000000100006', 'b0000000-0000-0000-0000-000000000001', '2026-09-05', 'S. Nakamura', 7),
  ('b0000000-0000-0000-0000-000000100007', 'b0000000-0000-0000-0000-000000000001', '2026-10-15', 'R. Almeida', 8),
  ('b0000000-0000-0000-0000-000000100008', 'b0000000-0000-0000-0000-000000000001', '2026-11-10', 'S. Nakamura', 7)
ON CONFLICT (id) DO NOTHING;

-- Tickets: mostly resolved P3/P4, only 1 minor P2 breach — low SLA exposure
INSERT INTO tickets (id, ticket_id, project_id, type, priority, status, created_at, resolved_at) VALUES
  ('b0000000-0000-0000-0000-000000200001', 'TKT-MER-001', 'b0000000-0000-0000-0000-000000000001', 'incident', 'P3', 'resolved', '2026-05-20T09:00:00Z', '2026-05-21T14:00:00Z'),
  ('b0000000-0000-0000-0000-000000200002', 'TKT-MER-002', 'b0000000-0000-0000-0000-000000000001', 'incident', 'P4', 'resolved', '2026-07-08T14:00:00Z', '2026-07-09T10:00:00Z'),
  ('b0000000-0000-0000-0000-000000200003', 'TKT-MER-003', 'b0000000-0000-0000-0000-000000000001', 'incident', 'P2', 'resolved', '2026-09-15T11:00:00Z', '2026-09-16T08:00:00Z'),
  ('b0000000-0000-0000-0000-000000200004', 'TKT-MER-004', 'b0000000-0000-0000-0000-000000000001', 'feature', 'P3', 'open', '2026-11-20T10:00:00Z', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO imports (id, project_id, file_name, file_type, row_count) VALUES
  ('b0000000-0000-0000-0000-000000300001', 'b0000000-0000-0000-0000-000000000001', 'demo-hours-meridian.csv', 'csv', 8),
  ('b0000000-0000-0000-0000-000000300002', 'b0000000-0000-0000-0000-000000000001', 'demo-tickets-meridian.json', 'json', 4)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- PROJECT 2: Hidden Scope Creep — "NexusTel Solutions"
-- Red risk. Feature-request tickets disguised as incidents inflate hours beyond committed budget.
-- Budget: $12,000,000 | Committed: 800 hrs | Rate: $95/hr ($9,500/mo)
-- ============================================================================

INSERT INTO projects (id, client_name, contract_reference, start_date, end_date, budget_cents, committed_hours, hourly_rate_cents) VALUES
  ('b0000000-0000-0000-0000-000000000002', 'NexusTel Solutions', 'NEXTEL-2026-015', '2026-03-01', '2027-09-01', 1200000000, 800, 9500)
ON CONFLICT (id) DO NOTHING;

INSERT INTO contracts (id, project_id, storage_path) VALUES
  ('b0000000-0000-0000-0000-000000000102', 'b0000000-0000-0000-0000-000000000002', 'contracts/nex-tel-sla.pdf')
ON CONFLICT (id) DO NOTHING;

-- SLA clauses: 3 confirmed with moderate penalties, but breach history is high due to scope creep
INSERT INTO sla_clauses (id, project_id, clause_text, response_time_target, resolution_time_target, penalty_rate_pct, status, confirmed_at) VALUES
  ('b0000000-0000-0000-0000-000000010003', 'b0000000-0000-0000-0000-000000000002', 'P1 outages: response within 1 hour, resolution within 4 hours', '1h', '4h', 8.00, 'confirmed', now()),
  ('b0000000-0000-0000-0000-000000010004', 'b0000000-0000-0000-0000-000000000002', 'P2 incidents: resolution within 12 hours', NULL, '12h', 5.00, 'confirmed', now()),
  ('b0000000-0000-0000-0000-000000010005', 'b0000000-0000-0000-0000-000000000002', 'Monthly uptime target: 99.7% with 3% penalty per 0.1% shortfall', NULL, NULL, 3.00, 'confirmed', now())
ON CONFLICT (id) DO NOTHING;

-- Engineering hours: steadily climbing — 6+ months of heavy usage, approaching budget exhaustion
INSERT INTO engineering_hours (id, project_id, work_date, engineer, hours) VALUES
  ('b0000000-0000-0000-0000-000000100009', 'b0000000-0000-0000-0000-000000000002', '2026-03-15', 'T. Okonkwo', 10),
  ('b0000000-0000-0000-0000-000000100010', 'b0000000-0000-0000-0000-000000000002', '2026-04-10', 'T. Okonkwo', 9),
  ('b0000000-0000-0000-0000-000000100011', 'b0000000-0000-0000-0000-000000000002', '2026-05-08', 'L. Chen', 10),
  ('b0000000-0000-0000-0000-000000100012', 'b0000000-0000-0000-0000-000000000002', '2026-06-12', 'L. Chen', 9),
  ('b0000000-0000-0000-0000-000000100013', 'b0000000-0000-0000-0000-000000000002', '2026-07-15', 'T. Okonkwo', 10),
  ('b0000000-0000-0000-0000-000000100014', 'b0000000-0000-0000-0000-000000000002', '2026-08-10', 'L. Chen', 9),
  ('b0000000-0000-0000-0000-000000100015', 'b0000000-0000-0000-0000-000000000002', '2026-09-08', 'T. Okonkwo', 10),
  ('b0000000-0000-0000-0000-000000100016', 'b0000000-0000-0000-0000-000000000002', '2026-10-12', 'L. Chen', 9),
  ('b0000000-0000-0000-0000-000000100017', 'b0000000-0000-0000-0000-000000000002', '2026-11-05', 'T. Okonkwo', 10),
  ('b0000000-0000-0000-0000-000000100018', 'b0000000-0000-0000-0000-000000000002', '2026-11-20', 'L. Chen', 9)
ON CONFLICT (id) DO NOTHING;

-- Tickets: THE SCOPE CREEP PATTERN — feature-request tickets disguised as incidents,
-- with extended resolution times showing the hidden work burden
INSERT INTO tickets (id, ticket_id, project_id, type, priority, status, created_at, resolved_at) VALUES
  ('b0000000-0000-0000-0000-000000200005', 'TKT-NXT-001', 'b0000000-0000-0000-0000-000000000002', 'incident', 'P1', 'resolved', '2026-04-05T08:00:00Z', '2026-04-05T12:30:00Z'),
  ('b0000000-0000-0000-0000-000000200006', 'TKT-NXT-002', 'b0000000-0000-0000-0000-000000000002', 'incident', 'P1', 'resolved', '2026-05-18T14:00:00Z', '2026-05-19T09:00:00Z'),
  ('b0000000-0000-0000-0000-000000200007', 'TKT-NXT-003', 'b0000000-0000-0000-0000-000000000002', 'feature', 'P3', 'resolved', '2026-06-10T09:00:00Z', '2026-07-05T17:00:00Z'),
  ('b0000000-0000-0000-0000-000000200008', 'TKT-NXT-004', 'b0000000-0000-0000-0000-000000000002', 'feature', 'P3', 'resolved', '2026-07-15T10:00:00Z', '2026-08-10T14:00:00Z'),
  ('b0000000-0000-0000-0000-000000200009', 'TKT-NXT-005', 'b0000000-0000-0000-0000-000000000002', 'feature', 'P3', 'resolved', '2026-08-20T11:00:00Z', '2026-09-15T16:00:00Z'),
  ('b0000000-0000-0000-0000-000000200010', 'TKT-NXT-006', 'b0000000-0000-0000-0000-000000000002', 'incident', 'P2', 'resolved', '2026-09-10T08:30:00Z', '2026-09-12T15:00:00Z'),
  ('b0000000-0000-0000-0000-000000200011', 'TKT-NXT-007', 'b0000000-0000-0000-0000-000000000002', 'feature', 'P3', 'resolved', '2026-10-05T09:00:00Z', '2026-10-28T12:00:00Z'),
  ('b0000000-0000-0000-0000-000000200012', 'TKT-NXT-008', 'b0000000-0000-0000-0000-000000000002', 'feature', 'P3', 'open', '2026-11-15T14:00:00Z', NULL),
  ('b0000000-0000-0000-0000-000000200013', 'TKT-NXT-009', 'b0000000-0000-0000-0000-000000000002', 'feature', 'P3', 'open', '2026-11-25T10:00:00Z', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO imports (id, project_id, file_name, file_type, row_count) VALUES
  ('b0000000-0000-0000-0000-000000300003', 'b0000000-0000-0000-0000-000000000002', 'demo-hours-nex-tel.csv', 'csv', 10),
  ('b0000000-0000-0000-0000-000000300004', 'b0000000-0000-0000-0000-000000000002', 'demo-tickets-nex-tel.json', 'json', 9)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- PROJECT 3: Margin Erosion — "ApexConnect Systems"
-- Red risk. Senior engineers logging excessive hours cause EAC to exceed budget.
-- Budget: $5,000,000 | Committed: 300 hrs | Rate: $85/hr ($8,500/mo)
-- ============================================================================

INSERT INTO projects (id, client_name, contract_reference, start_date, end_date, budget_cents, committed_hours, hourly_rate_cents) VALUES
  ('b0000000-0000-0000-0000-000000000003', 'ApexConnect Systems', 'APEXCONN-2026-042', '2026-05-01', '2027-05-01', 500000000, 300, 8500)
ON CONFLICT (id) DO NOTHING;

INSERT INTO contracts (id, project_id, storage_path) VALUES
  ('b0000000-0000-0000-0000-000000000103', 'b0000000-0000-0000-0000-000000000003', 'contracts/apexconn-sla.pdf')
ON CONFLICT (id) DO NOTHING;

-- SLA clauses: 1 confirmed moderate penalty, low breach count
INSERT INTO sla_clauses (id, project_id, clause_text, response_time_target, resolution_time_target, penalty_rate_pct, status, confirmed_at) VALUES
  ('b0000000-0000-0000-0000-000000010006', 'b0000000-0000-0000-0000-000000000003', 'P2 resolution within 16 hours; 4% penalty per breach', NULL, '16h', 4.00, 'confirmed', now())
ON CONFLICT (id) DO NOTHING;

-- Engineering hours: heavy usage by senior engineers — burn rate climbing fast
-- ~180 hours in ~7 months = 60% of committed budget consumed early
INSERT INTO engineering_hours (id, project_id, work_date, engineer, hours) VALUES
  ('b0000000-0000-0000-0000-000000100019', 'b0000000-0000-0000-0000-000000000003', '2026-05-15', 'M. Vasquez (Sr.)', 12),
  ('b0000000-0000-0000-0000-000000100020', 'b0000000-0000-0000-0000-000000000003', '2026-06-10', 'M. Vasquez (Sr.)', 11),
  ('b0000000-0000-0000-0000-000000100021', 'b0000000-0000-0000-0000-000000000003', '2026-07-08', 'P. Johansson (Sr.)', 12),
  ('b0000000-0000-0000-0000-000000100022', 'b0000000-0000-0000-0000-000000000003', '2026-08-12', 'P. Johansson (Sr.)', 11),
  ('b0000000-0000-0000-0000-000000100023', 'b0000000-0000-0000-0000-000000000003', '2026-09-05', 'M. Vasquez (Sr.)', 12),
  ('b0000000-0000-0000-0000-000000100024', 'b0000000-0000-0000-0000-000000000003', '2026-10-10', 'P. Johansson (Sr.)', 11),
  ('b0000000-0000-0000-0000-000000100025', 'b0000000-0000-0000-0000-000000000003', '2026-11-08', 'M. Vasquez (Sr.)', 12)
ON CONFLICT (id) DO NOTHING;

-- Tickets: moderate incident volume, some P2 breaches but not the primary risk driver
INSERT INTO tickets (id, ticket_id, project_id, type, priority, status, created_at, resolved_at) VALUES
  ('b0000000-0000-0000-0000-000000200014', 'TKT-APEX-001', 'b0000000-0000-0000-0000-000000000003', 'incident', 'P2', 'resolved', '2026-06-20T10:00:00Z', '2026-06-22T14:00:00Z'),
  ('b0000000-0000-0000-0000-000000200015', 'TKT-APEX-002', 'b0000000-0000-0000-0000-000000000003', 'incident', 'P2', 'resolved', '2026-08-15T09:00:00Z', '2026-08-17T11:00:00Z'),
  ('b0000000-0000-0000-0000-000000200016', 'TKT-APEX-003', 'b0000000-0000-0000-0000-000000000003', 'incident', 'P3', 'resolved', '2026-10-01T14:00:00Z', '2026-10-03T09:00:00Z'),
  ('b0000000-0000-0000-0000-000000200017', 'TKT-APEX-004', 'b0000000-0000-0000-0000-000000000003', 'feature', 'P3', 'open', '2026-11-18T11:00:00Z', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO imports (id, project_id, file_name, file_type, row_count) VALUES
  ('b0000000-0000-0000-0000-000000300005', 'b0000000-0000-0000-0000-000000000003', 'demo-hours-apexconn.csv', 'csv', 7),
  ('b0000000-0000-0000-0000-000000300006', 'b0000000-0000-0000-0000-000000000003', 'demo-tickets-apexconn.json', 'json', 4)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- PROJECT 4: Critical SLA Exposure — "VeloCloud Partners"
-- Red risk. High P1/P2 breach rate with steep penalty rates drives SLA exposure > 5% of contract value.
-- Budget: $15,000,000 | Committed: 600 hrs | Rate: $90/hr ($9,000/mo)
-- ============================================================================

INSERT INTO projects (id, client_name, contract_reference, start_date, end_date, budget_cents, committed_hours, hourly_rate_cents) VALUES
  ('b0000000-0000-0000-0000-000000000004', 'VeloCloud Partners', 'VELOCLD-2026-088', '2026-06-01', '2027-12-01', 1500000000, 600, 9000)
ON CONFLICT (id) DO NOTHING;

INSERT INTO contracts (id, project_id, storage_path) VALUES
  ('b0000000-0000-0000-0000-000000000104', 'b0000000-0000-0000-0000-000000000004', 'contracts/velocloud-sla.pdf')
ON CONFLICT (id) DO NOTHING;

-- SLA clauses: 3 confirmed with HIGH penalty rates (8–12%) — the primary risk driver
INSERT INTO sla_clauses (id, project_id, clause_text, response_time_target, resolution_time_target, penalty_rate_pct, status, confirmed_at) VALUES
  ('b0000000-0000-0000-0000-000000010007', 'b0000000-0000-0000-0000-000000000004', 'P1 critical service outage: response within 30 minutes, resolution within 2 hours — 12% penalty per breach', '30m', '2h', 12.00, 'confirmed', now()),
  ('b0000000-0000-0000-0000-000000010008', 'b0000000-0000-0000-0000-000000000004', 'P2 major incident: resolution within 6 hours — 8% penalty per breach', NULL, '6h', 8.00, 'confirmed', now()),
  ('b0000000-0000-0000-0000-000000010009', 'b0000000-0000-0000-0000-000000000004', 'Monthly SLA compliance report required; 5% penalty for late delivery', NULL, NULL, 5.00, 'confirmed', now())
ON CONFLICT (id) DO NOTHING;

-- Engineering hours: moderate usage but the SLA breaches are the dominant risk factor
INSERT INTO engineering_hours (id, project_id, work_date, engineer, hours) VALUES
  ('b0000000-0000-0000-0000-000000100026', 'b0000000-0000-0000-0000-000000000004', '2026-06-15', 'K. Adebayo', 8),
  ('b0000000-0000-0000-0000-000000100027', 'b0000000-0000-0000-0000-000000000004', '2026-07-10', 'K. Adebayo', 8),
  ('b0000000-0000-0000-0000-000000100028', 'b0000000-0000-0000-0000-000000000004', '2026-08-08', 'D. Petrov', 9),
  ('b0000000-0000-0000-0000-000000100029', 'b0000000-0000-0000-0000-000000000004', '2026-09-12', 'D. Petrov', 8),
  ('b0000000-0000-0000-0000-000000100030', 'b0000000-0000-0000-0000-000000000004', '2026-10-15', 'K. Adebayo', 9),
  ('b0000000-0000-0000-0000-000000100031', 'b0000000-0000-0000-0000-000000000004', '2026-11-10', 'D. Petrov', 8)
ON CONFLICT (id) DO NOTHING;

-- Tickets: THE SLA BREACH PATTERN — numerous P1/P2 incidents with poor resolution times,
-- creating high breach probability that amplifies the steep penalty rates
INSERT INTO tickets (id, ticket_id, project_id, type, priority, status, created_at, resolved_at) VALUES
  ('b0000000-0000-0000-0000-000000200018', 'TKT-VLC-001', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P1', 'resolved', '2026-07-01T03:00:00Z', '2026-07-01T08:30:00Z'),
  ('b0000000-0000-0000-0000-000000200019', 'TKT-VLC-002', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P1', 'resolved', '2026-07-25T22:00:00Z', '2026-07-26T06:00:00Z'),
  ('b0000000-0000-0000-0000-000000200020', 'TKT-VLC-003', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P1', 'resolved', '2026-08-15T14:00:00Z', '2026-08-16T02:00:00Z'),
  ('b0000000-0000-0000-0000-000000200021', 'TKT-VLC-004', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P2', 'resolved', '2026-08-30T10:00:00Z', '2026-09-01T16:00:00Z'),
  ('b0000000-0000-0000-0000-000000200022', 'TKT-VLC-005', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P1', 'resolved', '2026-09-20T08:00:00Z', '2026-09-20T18:00:00Z'),
  ('b0000000-0000-0000-0000-000000200023', 'TKT-VLC-006', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P2', 'resolved', '2026-10-05T15:00:00Z', '2026-10-07T09:00:00Z'),
  ('b0000000-0000-0000-0000-000000200024', 'TKT-VLC-007', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P1', 'resolved', '2026-10-28T06:00:00Z', '2026-10-28T14:00:00Z'),
  ('b0000000-0000-0000-0000-000000200025', 'TKT-VLC-008', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P2', 'resolved', '2026-11-10T12:00:00Z', '2026-11-12T08:00:00Z'),
  ('b0000000-0000-0000-0000-000000200026', 'TKT-VLC-009', 'b0000000-0000-0000-0000-000000000004', 'incident', 'P3', 'resolved', '2026-11-15T09:00:00Z', '2026-11-16T14:00:00Z'),
  ('b0000000-0000-0000-0000-000000200027', 'TKT-VLC-010', 'b0000000-0000-0000-0000-000000000004', 'feature', 'P3', 'open', '2026-11-25T11:00:00Z', NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO imports (id, project_id, file_name, file_type, row_count) VALUES
  ('b0000000-0000-0000-0000-000000300007', 'b0000000-0000-0000-0000-000000000004', 'demo-hours-velocloud.csv', 'csv', 6),
  ('b0000000-0000-0000-0000-000000300008', 'b0000000-0000-0000-0000-000000000004', 'demo-tickets-velocloud.json', 'json', 10)
ON CONFLICT (id) DO NOTHING;

-- Mark seed as applied
INSERT INTO seed_marker (id, created_at) VALUES (1, now())
ON CONFLICT (id) DO UPDATE SET created_at = EXCLUDED.created_at;
