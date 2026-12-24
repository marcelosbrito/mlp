import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";

/**
 * GET /api/operations — Engineering hours and tickets with project names/rates.
 */
export async function GET() {
  try {
    const supabase = createServerSupabase();

    // Fetch all projects for name + rate lookup
    const { data: projectRows } = await supabase.from("projects").select("*");
    const projectMap = new Map<string, { client_name: string; hourly_rate_cents: number }>();
    (projectRows ?? []).forEach((p) =>
      projectMap.set(p.id as string, {
        client_name: p.client_name as string,
        hourly_rate_cents: Number(p.hourly_rate_cents),
      })
    );

    // Fetch engineering hours
    const { data: hoursRows } = await supabase.from("engineering_hours").select("*");
    const worklogs = (hoursRows ?? []).map((h) => {
      const proj = projectMap.get(h.project_id as string);
      return {
        id: h.id as string,
        project_id: h.project_id as string,
        client_name: proj?.client_name || "Unknown",
        work_date: h.work_date as string,
        engineer: h.engineer as string,
        planned_hours: 8, // Default planned hours per day
        actual_hours: Number(h.hours),
        hourly_rate_cents: proj?.hourly_rate_cents ?? 0,
      };
    });

    // Fetch tickets
    const { data: ticketRows } = await supabase.from("tickets").select("*");
    const tickets = (ticketRows ?? []).map((t) => {
      const proj = projectMap.get(t.project_id as string);
      return {
        ticket_id: t.ticket_id as string,
        project_id: t.project_id as string,
        client_name: proj?.client_name || "Unknown",
        type: t.type as string,
        priority: t.priority as string,
        status: t.status as string,
        created_at: t.created_at as string,
        resolved_at: t.resolved_at as string | null,
        scope_creep_flag: (t.type === "feature" && t.status === "resolved") || 
                          (t.type === "feature" && t.status === "open"),
      };
    });

    return NextResponse.json({ worklogs, tickets });
  } catch (err) {
    console.error("[api/operations] Error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
