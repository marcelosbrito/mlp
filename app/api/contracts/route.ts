import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * GET /api/contracts — List all contracts with project names.
 */
export async function GET() {
  try {
    const supabase = createServerSupabase();

    // Fetch all projects for name lookup
    const { data: projectRows } = await supabase.from("projects").select("id, client_name");
    const projectMap = new Map<string, string>();
    (projectRows ?? []).forEach((p) => projectMap.set(p.id as string, p.client_name as string));

    // Fetch all contracts
    const { data: contractRows, error } = await supabase
      .from("contracts")
      .select("*")
      .order("uploaded_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const contracts = (contractRows ?? []).map((c) => ({
      id: c.id as string,
      project_id: c.project_id as string,
      file_name: extractFileName(c.storage_path as string),
      storage_path: c.storage_path as string,
      page_count: null as number | null, // Not stored — derive from PDF parsing later
      parsing_status: "pending" as "parsed" | "pending" | "failed", // Default until parsed
      clause_count: 0, // Populated after SLA extraction
      uploaded_at: c.uploaded_at as string,
    }));

    return NextResponse.json(contracts);
  } catch (err) {
    console.error("[api/contracts] Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/** Extract file name from storage path (e.g. 'contracts/foo.pdf' → 'foo.pdf'). */
function extractFileName(storagePath: string): string {
  const parts = storagePath.split("/");
  return parts[parts.length - 1] || storagePath;
}
