/**
 * AI Gateway Schemas — Zod schemas for structured LLM output validation.
 *
 * Used by `lib/ai-gateway.ts` to validate responses from free-tier providers.
 */

import { z } from "zod";

/** Schema for a single AI risk insight returned by the gateway. */
export const aiInsightSchema = z.object({
  project_name: z.string().min(1, "Missing project name"),
  anomaly_type: z.string().min(1, "Missing anomaly type"),
  confidence_score: z.number().int().min(0).max(100),
  description: z.string().min(1, "Missing description"),
  suggested_action: z.string().min(1, "Missing suggested action"),
});

/** Schema for the full insights array response. */
export const aiInsightsArraySchema = z.array(aiInsightSchema);

export type AiInsight = z.infer<typeof aiInsightSchema>;
export type AiInsightsArray = z.infer<typeof aiInsightsArraySchema>;
