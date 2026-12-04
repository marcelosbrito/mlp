import { NextResponse } from "next/server";
import Papa from "papaparse";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * POST /api/projects/[id]/imports/tickets — Import operational tickets from CSV/JSON.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  // Verify project exists
  const supabase = createServerSupabase();
  const { data: project } = await supabase
    .from("projects")
    .select("id")
    .eq("id", id)
    .single();

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  const fileName = file?.name ?? "unknown";

  if (!file) {
    return NextResponse.json(
      { error: "No file provided" },
      { status: 422 }
    );
  }

  const text = await file.text();
  let rows: Record<string, unknown>[];

  // Parse CSV or JSON
  if (file.type === "application/json" || fileName.endsWith(".json")) {
    try {
      rows = JSON.parse(text);
      if (!Array.isArray(rows)) {
        return NextResponse.json(
          { error: "JSON must be an array of ticket records" },
          { status: 422 }
        );
      }
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON format" },
        { status: 422 }
      );
    }
  } else {
    const parseResult = Papa.parse(text, { header: true, skipEmptyLines: true });
    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { error: `CSV parse errors: ${parseResult.errors[0].message}` },
        { status: 422 }
      );
    }
    rows = parseResult.data as Record<string, unknown>[];
  }

  // Normalize and upsert each row (idempotent by ticket_id)
  const validRows: Array<{
    ticket_id: string;
    project_id: string;
    type?: string | null;
    priority?: string | null;
    status?: string | null;
    created_at: string;
    resolved_at?: string | null;
    source_file?: string;
    imported_at: string;
  }> = [];
  const errors: Array<{ row: number; reason: string }> = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] as Record<string, string | number | undefined>;
    const rowNum = i + 1;

    // ticket_id is required and unique
    if (!row.ticket_id) {
      errors.push({ row: rowNum, reason: "Missing ticket_id" });
      continue;
    }

    // Normalize status to lowercase
    const status = typeof row.status === "string" ? row.status.toLowerCase().trim() : null;
    const priority = typeof row.priority === "string" ? row.priority.toLowerCase().trim() : null;
    const type = typeof row.type === "string" ? row.type.toLowerCase().trim() : null;

    // Normalize dates to ISO 8601
    let resolvedAt: string | undefined;
    if (row.resolved_at) {
      try {
        resolvedAt = new Date(String(row.resolved_at)).toISOString();
      } catch {
        errors.push({ row: rowNum, reason: `Invalid resolved_at date: ${row.resolved_at}` });
        continue;
      }
    }

    let createdAt: string;
    try {
      createdAt = new Date(String(row.created_at)).toISOString();
    } catch {
      errors.push({ row: rowNum, reason: `Invalid created_at date: ${row.created_at}` });
      continue;
    }

    validRows.push({
      ticket_id: String(row.ticket_id),
      project_id: id,
      type,
      priority,
      status,
      created_at: createdAt,
      resolved_at: resolvedAt || undefined,
      source_file: fileName,
      imported_at: new Date().toISOString(),
    });
  }

  // Idempotent upsert by ticket_id
  if (validRows.length > 0) {
    const { error: insertError } = await supabase
      .from("tickets")
      .upsert(validRows, {
        onConflict: "ticket_id",
        ignoreDuplicates: false,
      });

    if (insertError) {
      return NextResponse.json(
        { error: `Upsert failed: ${insertError.message}` },
        { status: 500 }
      );
    }
  }

  // Record the import
  await supabase.from("imports").insert({
    project_id: id,
    file_name: fileName,
    file_type: "tickets",
    row_count: validRows.length,
    error_report: errors.length > 0 ? errors : null,
  });

  return NextResponse.json({
    imported: validRows.length,
    rejected: errors.length,
    errors,
  });
}
