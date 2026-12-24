/**
 * Financial Engine — Pure deterministic calculations for CX project analytics.
 *
 * All functions are side-effect free: same inputs always produce the same outputs.
 * No LLM involvement in any financial math.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

export interface ProjectData {
  id: string;
  client_name: string;
  start_date: string | Date;
  end_date: string | Date | null;
  budget_cents: number; // integer cents (e.g. 10_000_000 = $10,000.00)
  committed_hours: number; // planned engineering hours
  hourly_rate_cents: number; // integer cents per hour
}

export interface HourRecord {
  project_id: string;
  work_date: string | Date;
  engineer: string;
  hours: number;
}

export interface SlaClause {
  id: string;
  project_id: string;
  clause_text: string;
  penalty_rate_pct: number | null;
  status: "extracted" | "confirmed" | "rejected";
}

export interface TicketRecord {
  ticket_id: string;
  project_id: string;
  priority: string | null;
  status: string | null;
  created_at: string | Date;
  resolved_at: string | Date | null;
}

// ─── Burn Rate (percentage) ──────────────────────────────────────────────────

/**
 * Compute engineering burn rate as a percentage.
 * Formula: (actual_hours / committed_hours) × 100
 */
export function computeBurnRatePercent(
  project: ProjectData,
  hours: HourRecord[]
): number {
  const actualHours = hours.reduce((sum, h) => sum + h.hours, 0);
  if (project.committed_hours === 0 || actualHours === 0) return 0;
  return Math.round((actualHours / project.committed_hours) * 10000) / 100; // 2 decimal places
}

/**
 * Compute monthly burn cost in dollars.
 * Formula: (total_hours × hourly_rate) / months_elapsed
 */
export function computeMonthlyBurnCost(
  project: ProjectData,
  hours: HourRecord[],
  options?: { asOf?: Date }
): number {
  const actualHours = hours.reduce((sum, h) => sum + h.hours, 0);
  if (actualHours === 0) return 0;

  const totalCostCents = Math.round(actualHours * project.hourly_rate_cents);
  const asOf = options?.asOf ?? new Date();
  const monthsElapsed = computeMonthsElapsed(project.start_date, asOf);
  if (monthsElapsed === 0) return 0;

  // Return dollars with 2 decimal places
  return Math.round((totalCostCents / monthsElapsed) / 100 * 100) / 100;
}

/**
 * Compute the number of calendar months between startDate and asOf date.
 */
function computeMonthsElapsed(startDate: string | Date, asOf: Date = new Date()): number {
  const start = new Date(startDate);
  const months = (asOf.getFullYear() - start.getFullYear()) * 12 + (asOf.getMonth() - start.getMonth());
  return Math.max(months, 1); // minimum 1 month to avoid division by zero
}

// ─── Gross Margin ────────────────────────────────────────────────────────────

export interface MarginResult {
  marginPct: number | null; // null means N/A (zero revenue)
  contractValueCents: number;
  eacCostCents: number;
  projectedProfitCents: number | null;
}

/**
 * Compute gross margin percentage.
 * Returns null when revenue (budget_cents) is zero → "N/A".
 */
export function computeGrossMargin(
  project: ProjectData,
  hours: HourRecord[]
): MarginResult {
  const actualHours = hours.reduce((sum, h) => sum + h.hours, 0);
  const actualCostCents = Math.round(actualHours * project.hourly_rate_cents);
  const contractValueCents = project.budget_cents;

  if (contractValueCents === 0) {
    return {
      marginPct: null,
      contractValueCents: 0,
      eacCostCents: actualCostCents,
      projectedProfitCents: null,
    };
  }

  // TODO: Replace with `actualCost / (completion_pct / 100)` once projects table has
  // a task_completion_percentage column. See design.md § D2 + Open Questions.
  // MVP heuristic: project current spend rate forward, capped at 3× budget to avoid
  // absurdly high EAC on early-stage projects with few logged hours.
  const eacCostCents = Math.min(actualCostCents * 2, contractValueCents * 3);

  const projectedProfitCents = contractValueCents - eacCostCents;
  const marginPct = Math.round((projectedProfitCents / contractValueCents) * 10000) / 100;

  return {
    marginPct,
    contractValueCents,
    eacCostCents,
    projectedProfitCents,
  };
}

// ─── SLA Penalty Exposure ────────────────────────────────────────────────────

export interface SlaExposureResult {
  totalExposureCents: number;
  clauses: Array<{
    clauseId: string;
    penaltyRatePct: number | null;
    breachProbability: number;
    exposureCents: number;
  }>;
}

/**
 * Compute expected monthly SLA penalty exposure.
 * Formula per clause: penalty_rate_pct × contract_value × breach_probability
 * Only confirmed clauses are included.
 */
export function computeSlaExposure(
  project: ProjectData,
  clauses: SlaClause[],
  tickets: TicketRecord[]
): SlaExposureResult {
  const confirmed = clauses.filter((c) => c.status === "confirmed");
  if (confirmed.length === 0 || tickets.length === 0) {
    return { totalExposureCents: 0, clauses: [] };
  }

  // Breach probability: share of resolved tickets that exceeded SLA target.
  // For MVP: P1/P2 tickets resolved late count as breaches.
  const totalResolved = tickets.filter((t) => t.status !== "open").length;
  if (totalResolved === 0) {
    return { totalExposureCents: 0, clauses: [] };
  }

  // TODO: Compare resolved_at - created_at against each clause's SLA target
  // (response_time_target / resolution_time_target). See design.md Open Questions.
  // MVP heuristic: P1/P2 tickets are a reasonable proxy for SLA breaches.
  const breachCount = tickets.filter(
    (t) => t.priority === "P1" || t.priority === "P2"
  ).length;

  const breachProbability = Math.min(breachCount / totalResolved, 1);

  let totalExposureCents = 0;
  const clauseBreakdown: SlaExposureResult["clauses"] = [];

  for (const clause of confirmed) {
    if (clause.penalty_rate_pct == null || clause.penalty_rate_pct === 0) continue;

    const exposureCents = Math.round(
      (clause.penalty_rate_pct / 100) * project.budget_cents * breachProbability
    );
    totalExposureCents += exposureCents;

    clauseBreakdown.push({
      clauseId: clause.id,
      penaltyRatePct: clause.penalty_rate_pct,
      breachProbability: Math.round(breachProbability * 100) / 100,
      exposureCents,
    });
  }

  return { totalExposureCents, clauses: clauseBreakdown };
}

// ─── Risk Classification (traffic lights) ────────────────────────────────────

export type RiskLevel = "green" | "amber" | "red";

export const TARGET_MARGIN_PCT = 30; // default target gross margin percentage

/**
 * Classify project risk based on deterministic thresholds.
 */
export function classifyRisk(
  burnRatePct: number,
  marginResult: MarginResult,
  slaExposureCents: number,
  targetMarginPct = TARGET_MARGIN_PCT // default target margin percentage
): RiskLevel {
  const leakageDelta = burnRatePct; // simplified: burn rate % is the delta signal

  const projectedMargin = marginResult.marginPct ?? 100;
  const marginBelowTarget = Math.max(0, targetMarginPct - projectedMargin);

  const slaExposureRatio =
    marginResult.contractValueCents > 0
      ? slaExposureCents / marginResult.contractValueCents * 100
      : 0;

  // CRITICAL: leakage > 20% OR margin drops > 8% below target OR SLA exposure > 5% of contract
  if (leakageDelta > 20 || marginBelowTarget > 8 || slaExposureRatio > 5) {
    return "red";
  }

  // WARNING: leakage 10-20% OR margin drops 3-8% below target OR SLA exposure 1-5%
  if (leakageDelta > 10 || marginBelowTarget > 3 || slaExposureRatio > 1) {
    return "amber";
  }

  return "green";
}

// ─── Dashboard Aggregation ───────────────────────────────────────────────────

export interface DashboardKpi {
  projectId: string;
  clientName: string;
  burnRatePct: number;
  monthlyBurnCostDollars: number;
  marginResult: MarginResult;
  slaExposure: SlaExposureResult;
  riskLevel: RiskLevel;
}

/**
 * Aggregate all KPIs for a single project. Includes audit inputs.
 */
export function buildProjectDashboard(
  project: ProjectData,
  hours: HourRecord[],
  clauses: SlaClause[],
  tickets: TicketRecord[]
): DashboardKpi {
  const burnRatePct = computeBurnRatePercent(project, hours);
  const monthlyBurnCostDollars = computeMonthlyBurnCost(project, hours);
  const marginResult = computeGrossMargin(project, hours);
  const slaExposure = computeSlaExposure(project, clauses, tickets);
  const riskLevel = classifyRisk(burnRatePct, marginResult, slaExposure.totalExposureCents);

  return {
    projectId: project.id,
    clientName: project.client_name,
    burnRatePct,
    monthlyBurnCostDollars,
    marginResult,
    slaExposure,
    riskLevel,
  };
}
