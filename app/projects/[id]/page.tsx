import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ProjectForm } from "@/components/project-form";
import { ClauseReview } from "@/components/clause-review";
import ContractUploadSection from "./contract-upload-section";

export const instant = false;

/**
 * Project detail page — Overview, contracts/clauses, hours import, tickets import.
 */
export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolved = await getResolvedParams(params);
  if (!resolved) notFound();

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-muted-foreground hover:underline mb-1 inline-block">
            ← Back to projects
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight">{resolved.project.client_name}</h1>
          {resolved.project.contract_reference && (
            <p className="text-sm text-muted-foreground">Ref: {resolved.project.contract_reference}</p>
          )}
        </div>
        <Link href={`/projects/${resolved.id}/edit`}>
          <Button variant="outline">Edit</Button>
        </Link>
      </div>

      {/* Commercial baseline summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Budget</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${(resolved.project.budget_cents / 100).toLocaleString()}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Committed Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{Number(resolved.project.committed_hours).toLocaleString()}h</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Hourly Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">${(resolved.project.hourly_rate_cents / 100).toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs: Clauses, Hours Import, Tickets Import */}
      <Tabs defaultValue="clauses" className="w-full">
        <TabsList>
          <TabsTrigger value="clauses">SLA Clauses</TabsTrigger>
          <TabsTrigger value="hours">Hours Import</TabsTrigger>
          <TabsTrigger value="tickets">Tickets Import</TabsTrigger>
        </TabsList>

        {/* SLA Clauses tab */}
        <TabsContent value="clauses" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">Contract Upload &amp; Extraction</h2>
          </div>

          <ContractUploadSection projectId={resolved.id} contracts={resolved.contracts} />

          {resolved.contracts.length === 0 && (
            <Card>
              <CardContent className="p-6 text-center text-muted-foreground">
                No contracts uploaded yet. Upload a PDF contract to extract SLA clauses.
              </CardContent>
            </Card>
          )}

          <div className="flex items-center justify-between pt-2">
            <h2 className="text-lg font-medium">Extracted Clauses</h2>
          </div>

          <ClauseReview projectId={resolved.id} clauses={resolved.clauses} onRefresh={() => {}} />
        </TabsContent>

        {/* Hours Import tab */}
        <TabsContent value="hours">
          <HoursImportTab projectId={resolved.id} />
        </TabsContent>

        {/* Tickets Import tab */}
        <TabsContent value="tickets">
          <TicketsImportTab projectId={resolved.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

async function getResolvedParams(
  params: Promise<{ id: string }>
): Promise<{ id: string; project: { client_name: string; contract_reference: string | null; budget_cents: number; committed_hours: number; hourly_rate_cents: number }; clauses: Array<{id:string;clause_text:string;response_time_target:string|null;resolution_time_target:string|null;penalty_rate_pct:number|null;status:"extracted"|"confirmed"|"rejected"}>; contracts: Array<{id:string;storage_path:string;uploaded_at:string}> } | null> {
  "use cache";
  const { id } = await params;

  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = createServerSupabase();

  const [projectRes, clausesRes, contractsRes] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).single(),
    supabase.from("sla_clauses").select("*").eq("project_id", id),
    supabase.from("contracts").select("*").eq("project_id", id),
  ]);

  if (!projectRes.data) return null;

  const project = projectRes.data as { client_name: string; contract_reference: string | null; budget_cents: number; committed_hours: number; hourly_rate_cents: number };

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
  };
}

/** Hours import tab. */
function HoursImportTab({ projectId }: { projectId: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Engineering Hours Import</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Upload a CSV or JSON file with columns: date, engineer, hours.
        </p>
        <form action={`/api/projects/${projectId}/imports/hours`} method="POST" encType="multipart/form-data">
          <div className="flex gap-2">
            <input name="file" type="file" accept=".csv,.json" className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-muted file:text-sm" />
            <Button type="submit">Import Hours</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

/** Tickets import tab. */
function TicketsImportTab({ projectId }: { projectId: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Tickets Import</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          Upload a CSV or JSON file with columns: ticket_id, type, priority, status, created_at, resolved_at.
        </p>
        <form action={`/api/projects/${projectId}/imports/tickets`} method="POST" encType="multipart/form-data">
          <div className="flex gap-2">
            <input name="file" type="file" accept=".csv,.json" className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-muted file:text-sm" />
            <Button type="submit">Import Tickets</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
