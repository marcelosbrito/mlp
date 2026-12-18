/**
 * CSV Import Validation — Zod schemas matching existing timesheet/ticket data structures.
 *
 * Used by the `/imports` page for row-level validation feedback before submission.
 */

import { z } from "zod";

// ─── Ticket Row Schema (matches `tickets` table + import route) ──────────────

export const ticketRowSchema = z.object({
  ticket_id: z.string().min(1, "Missing ticket_id"),
  created_at: z.string().refine(
    (val) => !isNaN(new Date(val).getTime()),
    "Invalid created_at date"
  ),
  status: z.string().optional().or(z.literal("").transform(() => undefined)),
  priority: z.string().optional().or(z.literal("").transform(() => undefined)),
  type: z.string().optional().or(z.literal("").transform(() => undefined)),
});

export type TicketRow = z.infer<typeof ticketRowSchema>;

// ─── Engineering Hours Row Schema (matches `engineering_hours` table + import route) ──

export const hoursRowSchema = z.object({
  date: z.string().refine(
    (val) => !isNaN(new Date(val).getTime()),
    "Invalid date"
  ),
  engineer: z.string().min(1, "Missing engineer name"),
  hours: z.string().refine(
    (val) => {
      const num = Number(val);
      return !isNaN(num) && num > 0;
    },
    "Invalid hours value"
  ),
});

export type HoursRow = z.infer<typeof hoursRowSchema>;

// ─── CSV Parser Helpers ──────────────────────────────────────────────────────

/**
 * Parse a CSV string into an array of row objects (header-keyed).
 * Returns `{ headers, rows }` or null if the input is empty/invalid.
 */
export function parseCsv(csvText: string): { headers: string[]; rows: Record<string, string>[] } | null {
  const lines = csvText.split("\n").filter((l) => l.trim());
  if (lines.length < 2) return null;

  const headers = lines[0].split(",").map((h) => h.trim().replace(/^"|"$/g, ""));
  const rows: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim().replace(/^"|"$/g, ""));
    if (values.length === 0 || (values.length === 1 && !values[0])) continue;

    // Pad or truncate to match headers
    while (values.length < headers.length) values.push("");
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => { row[h] = values[idx] ?? ""; });
    rows.push(row);
  }

  return { headers, rows };
}

// ─── Row-Level Validation Functions ──────────────────────────────────────────

/**
 * Validate a single CSV row against the ticket schema.
 * Returns `null` if valid, or an error object `{ row, reason }` if invalid.
 */
export function validateTicketRow(row: Record<string, string>, rowNum: number): { row: number; reason: string } | null {
  const parsed = ticketRowSchema.safeParse(row);
  if (parsed.success) return null;

  // Collect all Zod issues into a single reason string
  const reasons = parsed.error.issues.map((i) => i.message).join("; ");
  return { row: rowNum, reason: reasons };
}

/**
 * Validate a single CSV row against the hours schema.
 * Returns `null` if valid, or an error object `{ row, reason }` if invalid.
 */
export function validateHoursRow(row: Record<string, string>, rowNum: number): { row: number; reason: string } | null {
  const parsed = hoursRowSchema.safeParse(row);
  if (parsed.success) return null;

  const reasons = parsed.error.issues.map((i) => i.message).join("; ");
  return { row: rowNum, reason: reasons };
}

/**
 * Validate all CSV rows against the given schema type.
 * Returns `{ validCount, errors }`.
 */
export function validateCsvRows(
  csvText: string,
  mode: "tickets" | "hours"
): { validCount: number; errors: Array<{ row: number; reason: string }> } {
  const parsed = parseCsv(csvText);
  if (!parsed || parsed.rows.length === 0) {
    return { validCount: 0, errors: [{ row: 0, reason: "CSV must contain a header row and at least one data row" }] };
  }

  const errors: Array<{ row: number; reason: string }> = [];
  let validCount = 0;

  for (let i = 0; i < parsed.rows.length; i++) {
    const rowNum = i + 2; // 1-indexed, header is row 1
    const error =
      mode === "tickets"
        ? validateTicketRow(parsed.rows[i], rowNum)
        : validateHoursRow(parsed.rows[i], rowNum);

    if (error) {
      errors.push(error);
    } else {
      validCount++;
    }
  }

  return { validCount, errors };
}
