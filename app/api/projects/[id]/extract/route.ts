import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { extractClausesFromContract } from "@/lib/sla-extraction";

/**
 * POST /api/projects/[id]/extract — Trigger SLA clause extraction on a contract.
 */
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  // Accept optional storage_path to extract from a specific contract.
  // If not provided, use the latest contract for this project.
  let storagePathParam = typeof body.storage_path === 'string' ? body.storage_path : undefined;

  if (!storagePathParam) {
    const supabase = createServerSupabase();
    const { data: contracts } = await supabase
      .from("contracts")
      .select("storage_path")
      .eq("project_id", id)
      .order("uploaded_at", { ascending: false })
      .limit(1);

    if (!contracts || contracts.length === 0) {
      return NextResponse.json(
        { error: "No contracts uploaded for this project" },
        { status: 422 }
      );
    }

    storagePathParam = contracts[0].storage_path;
  }

  if (!storagePathParam) return NextResponse.json({ error: "No contract path" }, { status: 422 });

  try {
    const result = await extractClausesFromContract(id, storagePathParam);

    if (!result) {
      return NextResponse.json(
        {
          error:
            "Extraction failed — all free-tier providers exhausted. Try again later.",
          clauses: [],
        },
        { status: 503 }
      );
    }

    // Return the newly extracted clauses for this project.
    const supabase = createServerSupabase();
    const { data: clauses } = await supabase
      .from("sla_clauses")
      .select("*")
      .eq("project_id", id)
      .eq("status", "extracted")
      .order("created_at", { ascending: false });

    return NextResponse.json({
      provider: result.provider,
      clauses: clauses ?? [],
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Extraction failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
