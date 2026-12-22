import { NextResponse } from "next/server";
import { callGateway } from "@/lib/ai-gateway";
import { aiInsightsArraySchema, type AiInsight } from "@/lib/ai-schemas";

/** Seeded AI insights used as fallback when all free-tier providers are exhausted. */
const SEED_INSIGHTS: AiInsight[] = [
  {
    project_name: "NexusTel Solutions",
    anomaly_type: "Scope Creep — Feature Requests as Incidents",
    confidence_score: 87,
    description:
      "6 of 9 tickets classified as 'feature' type but logged under incident workflow. Team is absorbing out-of-scope work without triggering change orders.",
    suggested_action:
      "Review ticket TKT-NXT-003 through TKT-NXT-012 for scope classification. Consider raising a formal change request with the client.",
  },
  {
    project_name: "ApexConnect Systems",
    anomaly_type: "Senior Hour Overrun — Margin Erosion",
    confidence_score: 92,
    description:
      "Two senior engineers (Vasquez, Johansson) averaging 11.6 hrs/week against a $85/hr rate. Projected cost exceeds budget by 4× within current trajectory.",
    suggested_action:
      "Escalate resource mix to client. Propose replacing senior hours with mid-level engineers or renegotiating the hourly rate tier.",
  },
  {
    project_name: "VeloCloud Partners",
    anomaly_type: "SLA Breach Cascade — P1 Response Times",
    confidence_score: 78,
    description:
      "4 of 5 P1 incidents resolved within SLA window but average resolution time is 9.2 hours against a 2-hour target. Penalty exposure at $1.8M (12% rate).",
    suggested_action:
      "Implement P1 war-room protocol with dedicated on-call rotation. Current breach probability of 40% will trigger maximum penalty clauses.",
  },
  {
    project_name: "Meridian Communications",
    anomaly_type: "Low Activity — Potential Under-Reporting",
    confidence_score: 65,
    description:
      "Only 8 hours logged across 2 engineers in the past 7 months. Burn rate of 7.5% is unusually low for a project at month 8 of 12.",
    suggested_action:
      "Verify timesheet completeness with engineering leads. Low burn may indicate scope reduction or reporting gaps rather than genuine efficiency gains.",
  },
];

/**
 * GET /api/insights — Fetch AI risk insights from OmniRoute gateway.
 *
 * Falls back to seeded data when all free-tier providers return 429/503.
 */
export async function GET() {
  try {
    const result = await callGateway(
      [
        {
          role: "system",
          content:
            "You are a CX project risk analyst. Return an array of AI risk insights based on the provided operational data. Respond with ONLY valid JSON — no markdown, no code fences, no explanation text.",
        },
        {
          role: "user",
          content:
            "Analyze the following project data and return risk insights as a JSON array of objects. Each object MUST include all five fields: project_name (string), anomaly_type (string), confidence_score (integer 0-100), description (string), suggested_action (string). Respond with ONLY valid JSON — no markdown, no code fences, no explanation text.",
        },
      ],
      aiInsightsArraySchema
    );

    if (!result) {
      // All providers exhausted — return seeded fallback data
      return NextResponse.json({
        insights: SEED_INSIGHTS,
        provider: "seed_fallback",
        quotaExhausted: true,
      });
    }

    return NextResponse.json({
      insights: result.data,
      provider: result.provider,
      quotaExhausted: false,
    });
  } catch (err) {
    // Unexpected error — still return seeded fallback so the page doesn't crash
    console.warn("[api/insights] Unexpected error:", err);
    return NextResponse.json({
      insights: SEED_INSIGHTS,
      provider: "seed_fallback",
      quotaExhausted: true,
      error: err instanceof Error ? err.message : "Unexpected error",
    });
  }
}
