/**
 * SLA Clause Extraction Service — unpdf → text → LLM → structured clauses.
 *
 * Extracts SLA clauses from PDF contracts using free-tier cloud models via OmniRoute.
 * Extracted clauses start as "extracted" and require human confirmation before affecting risk scores.
 */

import { createServerSupabase } from "@/lib/supabase/server";
import { callGateway, type GatewayResult } from "./ai-gateway";
import { z } from "zod";

/** Zod schema for a single SLA clause extracted from a PDF. */
const ClauseSchema = z.object({
  clauses: z.array(
    z.object({
      text: z.string().describe("The full clause text from the contract"),
      response_time_target: z
        .string()
        .nullable()
        .describe(
          "Expected response time target (e.g., '4h', '2 hours') or null if not specified"
        ),
      resolution_time_target: z
        .string()
        .nullable()
        .describe(
          "Expected resolution time target (e.g., '24h', '1 business day') or null if not specified"
        ),
      penalty_rate_pct: z
        .number()
        .nullable()
        .describe(
          "Penalty rate as a percentage of contract value per breach month, or null if not specified"
        ),
    })
  ),
});

/** Extract text from a PDF file buffer using unpdf. */
async function extractPdfText(buffer: Buffer): Promise<string> {
  const { getDocumentProxy, extractText } = await import("unpdf");

  const pdfData = new Uint8Array(buffer);
  const result = await extractText(pdfData);
  return typeof result.text === "string" ? result.text : (result.text?.join("\n\n") ?? "");
}

/**
 * Extract SLA clauses from a PDF contract stored in Supabase Storage.
 * @param projectId — The project ID the contract belongs to.
 * @param storagePath — The path to the PDF in Supabase Storage.
 * @returns Array of extracted clause objects, or null if extraction failed.
 */
export async function extractClausesFromContract(
  projectId: string,
  storagePath: string
): Promise<
  | { clauses: z.infer<typeof ClauseSchema>["clauses"]; provider: string }
  | null
> {
  const supabase = createServerSupabase();

  // Download the PDF from Storage
  const { data: fileData, error: downloadError } = await supabase.storage
    .from("contracts")
    .download(storagePath);

  if (downloadError) {
    throw new Error(`Failed to download contract: ${downloadError.message}`);
  }

  // Extract text from PDF
  const pdfBuffer = Buffer.from(
    new Uint8Array(await fileData.arrayBuffer())
  );
  const text = await extractPdfText(pdfBuffer);

  if (!text.trim()) {
    throw new Error("PDF contains no extractable text");
  }

  // Send to AI gateway for structured extraction
  const systemPrompt = `You are a contract analyst. Extract SLA (Service Level Agreement) clauses from the provided contract text. 
Return ONLY valid JSON matching the schema. If no SLA clauses are found, return an empty array.`;

  const result: GatewayResult<z.infer<typeof ClauseSchema>> | null =
    await callGateway(
      [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Contract text:\n\n${text}` },
      ],
      ClauseSchema
    );

  if (!result) {
    return null; // All providers exhausted.
  }

  // Persist extracted clauses as "extracted" (pending review).
  const clauses = result.data.clauses;
  for (const clause of clauses) {
    await supabase.from("sla_clauses").insert({
      project_id: projectId,
      clause_text: clause.text,
      response_time_target: clause.response_time_target,
      resolution_time_target: clause.resolution_time_target,
      penalty_rate_pct: clause.penalty_rate_pct,
      status: "extracted",
    });
  }

  return { clauses: result.data.clauses, provider: result.provider };
}
