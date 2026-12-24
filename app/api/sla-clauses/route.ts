import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * GET /api/sla-clauses — List all SLA clauses with project names.
 */
export async function GET() {
  try {
    const supabase = createServerSupabase();

    // Fetch all projects for name lookup
    const { data: projectRows } = await supabase.from("projects").select("id, client_name");
    const projectMap = new Map<string, string>();
    (projectRows ?? []).forEach((p) => projectMap.set(p.id as string, p.client_name as string));

    // Fetch all clauses
    const { data: clauseRows, error } = await supabase
      .from("sla_clauses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const clauses = (clauseRows ?? []).map((c) => ({
      id: c.id as string,
      project_id: c.project_id as string,
      client_name: projectMap.get(c.project_id as string) || "Unknown",
      clause_text: c.clause_text as string,
      response_time_target: c.response_time_target as string | null,
      resolution_time_target: c.resolution_time_target as string | null,
      penalty_rate_pct: typeof c.penalty_rate_pct === "number" ? Number(c.penalty_rate_pct) : null,
      status: (c.status as "extracted" | "confirmed" | "rejected") || "extracted",
    }));

    return NextResponse.json(clauses);
  } catch (err) {
    console.error("[api/sla-clauses] Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
