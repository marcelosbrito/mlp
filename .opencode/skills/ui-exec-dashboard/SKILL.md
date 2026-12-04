---
name: ui-exec-dashboard
description: Executive UI/UX design patterns using Next.js, Tailwind CSS, shadcn/ui, and Recharts. Activate when building dashboard screens, KPI cards, risk indicators, or contract review modals.
---

# Executive Dashboard UI/UX Guidelines

## 5-Second Executive Scan Principle
An Operations Director must grasp portfolio health within 5 seconds of landing on the dashboard:
1. **Top KPI Summary Row (4 Cards):**
   - Portfolio Projected Gross Margin (%) vs. Target
   - Total Revenue at Risk (SLA Penalty Exposure)
   - Active Critical Projects Count
   - Overall Engineering Burn Rate (%)
2. **Project Risk Matrix / Table:**
   - Clear visual traffic-light badges (`Healthy` = Emerald, `Warning` = Amber, `Critical` = Rose).
   - Columns: Client/Project Name, Contract Value, Burn Rate vs. Completion %, Projected Margin, SLA Exposure, and Primary AI Risk Flag.
3. **Actionable Visualizations (Recharts):**
   - **Burn-Up Comparison Chart:** Cumulative Planned Hours vs. Actual Consumed Hours vs. Scope Completion % over time.
   - Only include charts that directly support risk decisions; avoid decorative clutter.

## Human-in-the-Loop & Demo Ergonomics
- **Contract Clause Review Drawer/Modal:** Display AI-extracted SLA clauses side-by-side with the source PDF page number and a one-click **Approve / Reject / Edit** action.
- **Demo Controls:** Provide a prominent, non-intrusive **"Reset Demo Data"** button and a clear status badge indicating when simulated/demo data is active.