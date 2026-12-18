import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * POST /api/clauses/[id]/reject — Reject an SLA clause (extracted → rejected).
 */
export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerSupabase();

  // Fetch the clause to get its project_id before updating.
  const { data: clause, error: fetchError } = await supabase
    .from("sla_clauses")
    .select("project_id, status")
    .eq("id", id)
    .single();

  if (fetchError || !clause) {
    return NextResponse.json({ error: "Clause not found" }, { status: 404 });
  }

  // Only allow rejection from 'extracted' status.
  if (clause.status !== "extracted") {
    return NextResponse.json(
      { error: `Cannot reject clause with status '${clause.status}'` },
      { status: 422 }
    );
  }

  // Update to rejected status.
  const { data: updated, error: updateError } = await supabase
    .from("sla_clauses")
    .update({ status: "rejected" })
    .eq("id", id)
    .select()
    .single();

  if (updateError || !updated) {
    return NextResponse.json(
      { error: updateError?.message ?? "Update failed" },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, clause: updated });
}
