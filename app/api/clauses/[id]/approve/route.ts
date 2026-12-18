import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * POST /api/clauses/[id]/approve — Approve an SLA clause (extracted → confirmed).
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

  // Only allow approval from 'extracted' status.
  if (clause.status !== "extracted") {
    return NextResponse.json(
      { error: `Cannot approve clause with status '${clause.status}'` },
      { status: 422 }
    );
  }

  // Update to confirmed and set confirmed_at timestamp.
  const { data: updated, error: updateError } = await supabase
    .from("sla_clauses")
    .update({ status: "confirmed", confirmed_at: new Date().toISOString() })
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
