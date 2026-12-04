/**
 * AI Gateway Module — OmniRoute free-tier-only routing with automatic fallback.
 *
 * All LLM calls go through this module which wraps the OmniRoute endpoint.
 * On 429/503/quota errors it automatically falls back to the next provider.
 * Local models and paid providers are strictly prohibited.
 */

import { z } from "zod";

/**
 * Ordered list of free-tier providers configured via environment variables.
 * Each entry is a named model endpoint behind OmniRoute.
 */
const FREE_TIER_PROVIDERS = [
  process.env.AI_GATEWAY_PROVIDER_1,
  process.env.AI_GATEWAY_PROVIDER_2,
  process.env.AI_GATEWAY_PROVIDER_3,
].filter(Boolean) as string[];

/** Base URL for the OmniRoute gateway. */
const OMNIROUTE_BASE = process.env.OMNIROUTE_API_BASE_URL ?? "";
const OMNIROUTE_KEY = process.env.OMNIROUTE_API_KEY ?? "";

if (!OMNIROUTE_BASE && FREE_TIER_PROVIDERS.length === 0) {
  // Non-fatal: extraction can still work with seed data; warn at runtime.
  console.warn(
    "[ai-gateway] No OmniRoute endpoint or free-tier providers configured. " +
      "Set OMNIROUTE_API_BASE_URL and OMNIROUTE_API_KEY, or configure AI_GATEWAY_PROVIDER_*."
  );
}

export interface GatewayResult<T> {
  /** The structured output from the LLM. */
  data: T;
  /** Which provider model was used. */
  provider: string;
}

/**
 * Send a prompt to the OmniRoute gateway with automatic fallback across free-tier providers.
 * @param messages — Array of {role, content} message objects.
 * @param schema — Zod schema for structured output validation.
 * @returns The validated result or null if all providers fail.
 */
export async function callGateway<T extends z.ZodType>(
  messages: Array<{ role: "user" | "assistant" | "system"; content: string }>,
  schema: T,
  model?: string
): Promise<GatewayResult<z.infer<T>> | null> {
  const providers = model ? [model] : FREE_TIER_PROVIDERS;

  for (const provider of providers) {
    try {
      const response = await fetch(`${OMNIROUTE_BASE}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OMNIROUTE_KEY}`,
        },
        body: JSON.stringify({
          model: provider,
          messages,
          response_format: { type: "json_schema", json_schema: { schema } },
          temperature: 0.1,
          max_tokens: 4096,
        }),
      });

      if (!response.ok) {
        const status = response.status;
        // Only retry on transient errors (429, 503); hard errors pass through.
        if (status === 429 || status === 503) {
          console.warn(
            `[ai-gateway] Provider "${provider}" returned ${status}. Falling back...`
          );
          continue;
        }
        // For other errors, don't retry — the provider is likely misconfigured.
        throw new Error(`Provider "${provider}" failed with status ${status}`);
      }

      const json = await response.json();
      const rawOutput = json.choices?.[0]?.message?.content;

      if (!rawOutput) {
        throw new Error("Empty response from provider");
      }

      // Parse and validate structured output
      const parsed = JSON.parse(rawOutput);
      const validated = schema.parse(parsed);

      return { data: validated, provider };
    } catch (err) {
      console.warn(
        `[ai-gateway] Provider "${provider}" failed:`,
        err instanceof Error ? err.message : String(err)
      );
      // Continue to next provider in the fallback chain.
      continue;
    }
  }

  return null; // All providers exhausted.
}
