import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * GET /api/projects/[id]/clauses — List SLA clauses for a project.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerSupabase();

  const { data, error } = await supabase
    .from("sla_clauses")
    .select("*")
    .eq("project_id", id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

/**
 * PATCH /api/projects/[id]/clauses — Confirm or reject a clause.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();

  const { clause_id, status } = body as {
    clause_id?: string;
    status?: "confirmed" | "rejected";
  };

  if (!clause_id || !status) {
    return NextResponse.json(
      { error: "clause_id and status are required" },
      { status: 422 }
    );
  }

  const supabase = createServerSupabase();

  const updateData: Record<string, unknown> = { status };
  if (status === "confirmed") {
    updateData.confirmed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from("sla_clauses")
    .update(updateData)
    .eq("id", clause_id)
    .eq("project_id", id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Clause not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}
