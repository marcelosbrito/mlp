import { NextResponse } from "next/server";
import Papa from "papaparse";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * POST /api/projects/[id]/imports/hours — Import engineering hours from CSV/JSON.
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
          { error: "JSON must be an array of hour records" },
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
    // CSV parsing with papaparse
    const parseResult = Papa.parse(text, { header: true, skipEmptyLines: true });
    if (parseResult.errors.length > 0) {
      return NextResponse.json(
        { error: `CSV parse errors: ${parseResult.errors[0].message}` },
        { status: 422 }
      );
    }
    rows = parseResult.data as Record<string, unknown>[];
  }

  // Validate and upsert each row
  const validRows: Array<{
    project_id: string;
    work_date: string;
    engineer: string;
    hours: number;
    source_file?: string;
    imported_at?: string;
  }> = [];
  const errors: Array<{ row: number; reason: string }> = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i] as Record<string, string | number | undefined>;
    const rowNum = i + 1;

    // Validate required fields
    if (!row.date && !row.work_date) {
      errors.push({ row: rowNum, reason: "Missing date" });
      continue;
    }
    if (!row.engineer && !row.name) {
      errors.push({ row: rowNum, reason: "Missing engineer name" });
      continue;
    }
    const hours = Number(row.hours ?? row.value);
    if (!hours || hours <= 0) {
      errors.push({ row: rowNum, reason: `Invalid hours value: ${row.hours}` });
      continue;
    }

    validRows.push({
      project_id: id,
      work_date: String(row.date ?? row.work_date),
      engineer: String(row.engineer ?? row.name),
      hours,
      source_file: fileName,
      imported_at: new Date().toISOString(),
    });
  }

  // Transactional upsert of valid rows
  if (validRows.length > 0) {
    const { error: insertError } = await supabase
      .from("engineering_hours")
      .upsert(validRows, {
        onConflict: "project_id,work_date,engineer",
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
    file_type: "hours",
    row_count: validRows.length,
    error_report: errors.length > 0 ? errors : null,
  });

  return NextResponse.json({
    imported: validRows.length,
    rejected: errors.length,
    errors,
  });
}
