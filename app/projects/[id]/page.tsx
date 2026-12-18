import { notFound } from "next/navigation";
import ProjectDetailClient from "./project-detail-client";

export const instant = false;

/**
 * Project detail page — Server component that fetches data and delegates rendering to client wrapper.
 */
export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolved = await getResolvedParams(params);
  if (!resolved) notFound();

  return (
    <ProjectDetailClient
      id={resolved.id}
      project={{ ...resolved.project }}
      clauses={resolved.clauses}
      contracts={resolved.contracts}
      hours={resolved.hours}
      tickets={resolved.tickets}
      burnRatePct={resolved.burnRatePct}
      marginResult={resolved.marginResult}
      slaExposure={resolved.slaExposure}
    />
  );
}

async function getResolvedParams(
  params: Promise<{ id: string }>
): Promise<{
  id: string;
  project: { client_name: string; contract_reference: string | null; budget_cents: number; committed_hours: number; hourly_rate_cents: number };
  clauses: Array<{id:string;clause_text:string;response_time_target:string|null;resolution_time_target:string|null;penalty_rate_pct:number|null;status:"extracted"|"confirmed"|"rejected"}>;
  contracts: Array<{id:string;storage_path:string;uploaded_at:string}>;
  hours: Array<{project_id:string;work_date:string|Date;engineer:string;hours:number}>;
  tickets: Array<{ticket_id:string;project_id:string;priority:string|null;status:string|null;created_at:string|Date;resolved_at:string|Date|null}>;
  burnRatePct: number;
  marginResult: {marginPct:number|null;contractValueCents:number;eacCostCents:number;projectedProfitCents:number|null};
  slaExposure: {totalExposureCents:number;clauses:Array<{clauseId:string;penaltyRatePct:number|null;breachProbability:number;exposureCents:number}>};
} | null> {
  "use cache";
  const { id } = await params;

  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = createServerSupabase();

  const [projectRes, clausesRes, contractsRes, hoursRes, ticketsRes] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).single(),
    supabase.from("sla_clauses").select("*").eq("project_id", id),
    supabase.from("contracts").select("*").eq("project_id", id),
    supabase.from("engineering_hours").select("*").eq("project_id", id),
    supabase.from("tickets").select("*").eq("project_id", id),
  ]);

  if (!projectRes.data) return null;

  const project = projectRes.data as { client_name: string; contract_reference: string | null; budget_cents: number; committed_hours: number; hourly_rate_cents: number };
  const hours = (hoursRes.data ?? []).map((h: Record<string, unknown>) => ({
    project_id: h.project_id as string, work_date: h.work_date as string | Date, engineer: h.engineer as string, hours: Number(h.hours),
  }));
  const tickets = (ticketsRes.data ?? []).map((t: Record<string, unknown>) => ({
    ticket_id: t.ticket_id as string, project_id: t.project_id as string, priority: t.priority as string | null, status: t.status as string | null, created_at: t.created_at as string | Date, resolved_at: t.resolved_at as string | Date | null,
  }));

  // Compute dashboard KPIs using the financial engine
  const { computeBurnRatePercent, computeGrossMargin, computeSlaExposure } = await import("@/lib/financial-engine");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const burnRatePct = computeBurnRatePercent(project as any, hours);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const marginResult = computeGrossMargin(project as any, hours);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const slaExposure = computeSlaExposure(
    project as any,
    (clausesRes.data ?? []) as Array<any>,
    tickets
  );

  return {
    id,
    project,
    clauses: (clausesRes.data ?? []) as Array<{
      id: string;
      clause_text: string;
      response_time_target: string | null;
      resolution_time_target: string | null;
      penalty_rate_pct: number | null;
      status: "extracted" | "confirmed" | "rejected";
    }>,
    contracts: (contractsRes.data ?? []) as Array<{ id: string; storage_path: string; uploaded_at: string }>,
    hours,
    tickets,
    burnRatePct,
    marginResult,
    slaExposure,
  };
}
