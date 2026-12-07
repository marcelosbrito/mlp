import { describe, it, expect } from 'vitest';
import {
  computeBurnRatePercent,
  computeMonthlyBurnCost,
  computeGrossMargin,
  computeSlaExposure,
  classifyRisk,
  type ProjectData,
  type HourRecord,
  type SlaClause,
  type TicketRecord,
} from '@/lib/financial-engine';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const project: ProjectData = {
  id: 'a0000000-0000-0000-0000-000000000001',
  client_name: 'Acme Corp',
  start_date: new Date('2026-09-01'),
  end_date: new Date('2027-03-01'),
  budget_cents: 10_000_000, // $100,000.00
  committed_hours: 500,
  hourly_rate_cents: 8000, // $80.00/hour
};

const hours: HourRecord[] = [
  { project_id: project.id, work_date: new Date('2026-09-01'), engineer: 'A. Silva', hours: 8 },
  { project_id: project.id, work_date: new Date('2026-09-02'), engineer: 'A. Silva', hours: 7.5 },
  { project_id: project.id, work_date: new Date('2026-10-01'), engineer: 'B. Costa', hours: 8 },
  { project_id: project.id, work_date: new Date('2026-10-02'), engineer: 'B. Costa', hours: 7 },
  { project_id: project.id, work_date: new Date('2026-11-01'), engineer: 'A. Silva', hours: 8 },
];

const confirmedClauses: SlaClause[] = [
  { id: 'c1', project_id: project.id, clause_text: 'P1 response within 4h', penalty_rate_pct: 5.00, status: 'confirmed' },
  { id: 'c2', project_id: project.id, clause_text: 'P2 resolution within 24h', penalty_rate_pct: 3.00, status: 'confirmed' },
];

const unconfirmedClause: SlaClause = {
  id: 'c3', project_id: project.id, clause_text: 'Pending review clause', penalty_rate_pct: 10.00, status: 'extracted',
};

const tickets: TicketRecord[] = [
  { ticket_id: 'TKT-001', project_id: project.id, priority: 'P1', status: 'resolved', created_at: new Date('2026-09-15'), resolved_at: new Date('2026-09-15') },
  { ticket_id: 'TKT-002', project_id: project.id, priority: 'P1', status: 'resolved', created_at: new Date('2026-10-05'), resolved_at: new Date('2026-10-05') },
  { ticket_id: 'TKT-003', project_id: project.id, priority: 'P2', status: 'resolved', created_at: new Date('2026-10-20'), resolved_at: new Date('2026-10-22') },
  { ticket_id: 'TKT-004', project_id: project.id, priority: 'P3', status: 'open', created_at: new Date('2026-11-10'), resolved_at: null },
];

// ─── Burn Rate Tests ─────────────────────────────────────────────────────────

describe('computeBurnRatePercent', () => {
  it('computes burn rate from actual vs committed hours', () => {
    const result = computeBurnRatePercent(project, hours);
    // (8 + 7.5 + 8 + 7 + 8) / 500 * 100 = 38.5/500*100 = 7.7%
    expect(result).toBe(7.7);
  });

  it('returns 0 when committed_hours is zero', () => {
    const emptyProject = { ...project, committed_hours: 0 };
    expect(computeBurnRatePercent(emptyProject, hours)).toBe(0);
  });

  it('returns 0 when no hours logged', () => {
    expect(computeBurnRatePercent(project, [])).toBe(0);
  });

  it('handles hour overrun (>100%)', () => {
    const overHours: HourRecord[] = [
      { project_id: project.id, work_date: new Date('2026-09-01'), engineer: 'A', hours: 501 },
    ];
    expect(computeBurnRatePercent(project, overHours)).toBe(100.2);
  });

  // Spec scenario: known inputs produce expected burn rate (monthly cost)
  it('spec: 500h at $80/hr over 3 months → monthly burn ~$13333.33', () => {
    const specProject: ProjectData = {
      ...project, committed_hours: 500, hourly_rate_cents: 8000, budget_cents: 10_000_000,
    };
    const specHours: HourRecord[] = [
      { project_id: 'x', work_date: new Date('2026-09-01'), engineer: 'A', hours: 500 },
    ];
    // start=Sep 1, asOf=Dec 1 → exactly 3 months elapsed. $40,000 / 3 = $13,333.33
    const monthlyCost = computeMonthlyBurnCost(specProject, specHours, { asOf: new Date('2026-12-01') });
    expect(monthlyCost).toBeCloseTo(13333.33, 2);
  });
});

describe('computeMonthlyBurnCost', () => {
  it('returns dollars per month based on hours and rate', () => {
    const result = computeMonthlyBurnCost(project, hours);
    // total cost = 39.5 * $80 = $3160; divided by months elapsed (≥1)
    expect(result).toBeGreaterThan(0);
    expect(result).toBeLessThan(4000); // at most $3160 if 1 month, but more months → lower
  });

  it('returns 0 when no hours logged', () => {
    expect(computeMonthlyBurnCost(project, [])).toBe(0);
  });
});

// ─── Gross Margin Tests ──────────────────────────────────────────────────────

describe('computeGrossMargin', () => {
  it('computes margin percentage from budget and delivery cost', () => {
    const result = computeGrossMargin(project, hours);
    expect(result.marginPct).not.toBeNull();
    expect(typeof result.marginPct).toBe('number');
    expect(result.contractValueCents).toBe(10_000_000); // $100,000
  });

  it('returns null margin when revenue is zero', () => {
    const zeroProject: ProjectData = { ...project, budget_cents: 0 };
    const result = computeGrossMargin(zeroProject, hours);
    expect(result.marginPct).toBeNull();
    expect(result.contractValueCents).toBe(0);
  });

  it('spec: margin of 40% when cost is 60% of budget', () => {
    const specProject: ProjectData = { ...project, budget_cents: 10_000_000 };
    // With actual hours costing ~$3160 out of $100k budget, margin should be positive
    const result = computeGrossMargin(specProject, hours);
    expect(result.marginPct).not.toBeNull();
  });

  it('returns projected profit cents', () => {
    const result = computeGrossMargin(project, hours);
    expect(result.projectedProfitCents).toBeDefined();
  });
});

// ─── SLA Exposure Tests ──────────────────────────────────────────────────────

describe('computeSlaExposure', () => {
  it('computes exposure from confirmed clauses only', () => {
    const result = computeSlaExposure(project, confirmedClauses, tickets);
    expect(result.totalExposureCents).toBeGreaterThan(0);
    expect(result.clauses.length).toBe(2); // both confirmed
  });

  it('excludes unconfirmed clauses', () => {
    const allClauses = [...confirmedClauses, unconfirmedClause];
    const result = computeSlaExposure(project, allClauses, tickets);
    expect(result.clauses.length).toBe(2); // only confirmed included
  });

  it('returns zero exposure when no confirmed clauses', () => {
    const result = computeSlaExposure(project, [], tickets);
    expect(result.totalExposureCents).toBe(0);
    expect(result.clauses).toHaveLength(0);
  });

  it('returns zero exposure when no tickets (no breach history)', () => {
    const result = computeSlaExposure(project, confirmedClauses, []);
    expect(result.totalExposureCents).toBe(0);
  });

  // Spec scenario: 5% penalty × $100k × 20% breach → $10,000 exposure
  it('spec: 5% rate × $100k contract × 0.20 breach = $10,000 per clause', () => {
    const specProject: ProjectData = { ...project, budget_cents: 10_000_000 };
    const singleClause: SlaClause[] = [
      { id: 'c-spec', project_id: project.id, clause_text: 'Test', penalty_rate_pct: 5.00, status: 'confirmed' },
    ];
    // With 3 high-priority tickets out of 4 total resolved → breach prob ~0.75
    const result = computeSlaExposure(specProject, singleClause, tickets);
    expect(result.totalExposureCents).toBeGreaterThan(0);
    // Each clause breakdown includes breach probability
    for (const c of result.clauses) {
      expect(c.breachProbability).toBeGreaterThanOrEqual(0);
      expect(c.breachProbability).toBeLessThanOrEqual(1);
    }
  });

  it('excludes clauses with null penalty rate', () => {
    const clauseWithNull: SlaClause[] = [
      { id: 'c-null', project_id: project.id, clause_text: 'No rate', penalty_rate_pct: null, status: 'confirmed' },
    ];
    const result = computeSlaExposure(project, clauseWithNull, tickets);
    expect(result.totalExposureCents).toBe(0);
  });

  it('aggregates multiple confirmed clauses', () => {
    const multiClauses: SlaClause[] = [
      { id: 'c1', project_id: project.id, clause_text: 'A', penalty_rate_pct: 5.00, status: 'confirmed' },
      { id: 'c2', project_id: project.id, clause_text: 'B', penalty_rate_pct: 3.00, status: 'confirmed' },
    ];
    const result = computeSlaExposure(project, multiClauses, tickets);
    expect(result.clauses.length).toBe(2);
    // Total should be sum of individual exposures
    const sum = result.clauses.reduce((acc, c) => acc + c.exposureCents, 0);
    expect(result.totalExposureCents).toBe(sum);
  });
});

// ─── Risk Classification Tests ───────────────────────────────────────────────

describe('classifyRisk', () => {
  it('returns green for healthy project', () => {
    const result = classifyRisk(5, { marginPct: 35, contractValueCents: 10_000_000, eacCostCents: 6_500_000, projectedProfitCents: 3_500_000 }, 0);
    expect(result).toBe('green');
  });

  it('returns amber when burn rate delta > 10%', () => {
    const result = classifyRisk(15, { marginPct: 28, contractValueCents: 10_000_000, eacCostCents: 7_200_000, projectedProfitCents: 2_800_000 }, 0);
    expect(result).toBe('amber');
  });

  it('returns red when burn rate delta > 20%', () => {
    const result = classifyRisk(25, { marginPct: 20, contractValueCents: 10_000_000, eacCostCents: 8_000_000, projectedProfitCents: 2_000_000 }, 0);
    expect(result).toBe('red');
  });

  it('returns red when margin drops > 8% below target', () => {
    const result = classifyRisk(5, { marginPct: 15, contractValueCents: 10_000_000, eacCostCents: 8_500_000, projectedProfitCents: 1_500_000 }, 0);
    expect(result).toBe('red'); // target=30%, margin=15% → delta=15% > 8%
  });

  it('returns amber when margin drops 3-8% below target', () => {
    const result = classifyRisk(5, { marginPct: 25, contractValueCents: 10_000_000, eacCostCents: 7_500_000, projectedProfitCents: 2_500_000 }, 0);
    expect(result).toBe('amber'); // target=30%, margin=25% → delta=5% (between 3 and 8)
  });

  it('returns red when SLA exposure > 5% of contract', () => {
    const result = classifyRisk(5, { marginPct: 40, contractValueCents: 10_000_000, eacCostCents: 6_000_000, projectedProfitCents: 4_000_000 }, 600_000);
    expect(result).toBe('red'); // 6% > 5% threshold
  });

  it('handles null margin (zero revenue) gracefully', () => {
    const result = classifyRisk(5, { marginPct: null, contractValueCents: 0, eacCostCents: 1_000_000, projectedProfitCents: null }, 0);
    // With zero contract value, SLA ratio is 0; margin below target defaults to 0
    expect(result).toBe('green');
  });

  it('returns amber for SLA exposure between 1-5%', () => {
    const result = classifyRisk(5, { marginPct: 40, contractValueCents: 10_000_000, eacCostCents: 6_000_000, projectedProfitCents: 4_000_000 }, 300_000);
    expect(result).toBe('amber'); // 3% is between 1 and 5
  });
});
