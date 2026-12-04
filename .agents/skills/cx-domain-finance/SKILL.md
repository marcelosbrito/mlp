---
name: cx-domain-finance
description: Deterministic financial formulas, burn rate calculations, margin leakage thresholds, and SLA penalty exposure rules for CX systems integrators. Activate whenever creating or modifying financial logic, risk scoring, or engineering hour analytics.
---

# CX Domain Finance & Risk Rules

## Core Rule: 100% Deterministic Execution
- **NEVER** delegate arithmetic, margin projections, or penalty calculations to an LLM.
- All financial calculations must be pure, deterministic TypeScript functions covered by Vitest unit tests.
- Never conflate `task_completion_percentage` with `hours_consumed_percentage`; their divergence is the primary signal of margin leakage.

## Standard Formulas & Units
All monetary values must be normalized to a single base currency per project (default: `USD` or `BRL` stored as numeric/decimal with 2 decimal places).

1. **Engineering Burn Rate (%)**
   $$\text{Burn Rate} = \left(\frac{\text{Actual Hours Consumed}}{\text{Planned Engineering Hours}}\right) \times 100$$

2. **Actual Engineering Cost**
   $$\text{Actual Cost} = \sum (\text{Logged Hours}_i \times \text{Role Hourly Cost}_i)$$

3. **Estimate at Completion (EAC) Cost**
   - If `Completion % > 0`:
     $$\text{EAC Cost} = \frac{\text{Actual Cost}}{\text{Completion \%} / 100}$$
   - If `Completion % == 0`:
     $$\text{EAC Cost} = \text{Planned Budget} + \text{Actual Cost}$$

4. **Projected Gross Margin (%)**
   $$\text{Projected Margin \%} = \left(\frac{\text{Contract Value} - \text{EAC Cost}}{\text{Contract Value}}\right) \times 100$$

5. **Margin Leakage Delta (Scope vs. Effort Divergence)**
   $$\text{Leakage Delta} = \text{Burn Rate \%} - \text{Task Completion \%}$$

6. **SLA Penalty Exposure**
   $$\text{SLA Exposure} = \sum (\text{Confirmed Clause Penalty Amount or \% of Contract}) \text{ for active breached/at-risk SLA rules}$$

## Risk Classification Thresholds (Traffic Lights)
- **HEALTHY (`green`):** `Leakage Delta <= 10%` AND `Projected Margin >= Target Margin - 3%` AND `Active Critical SLA Risks == 0`.
- **WARNING (`amber`):** `10% < Leakage Delta <= 20%` OR `Projected Margin` drops `3% to 8%` below target OR open high-priority tickets within 24h of SLA threshold.
- **CRITICAL (`red`):** `Leakage Delta > 20%` OR `Projected Margin` drops `> 8%` below target OR imminent/active SLA penalty breach.