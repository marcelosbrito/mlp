-- Seed Script placeholder
-- No projects/contracts/hours/tickets are seeded here by default.
-- Use POST /api/reset-demo to populate demo data on demand, or create projects manually.

-- Seed marker for idempotent seeding
INSERT INTO seed_marker (id, created_at) VALUES (1, now())
ON CONFLICT (id) DO UPDATE SET created_at = EXCLUDED.created_at;
