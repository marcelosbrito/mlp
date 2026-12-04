import { notFound } from "next/navigation";
import Link from "next/link";
import { ProjectForm } from "@/components/project-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const instant = false;

/**
 * Edit project page — Form to update a project's commercial baseline.
 */
export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) notFound();

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div>
        <Link href={`/projects/${id}`} className="text-sm text-muted-foreground hover:underline mb-1 inline-block">
          ← Back to project
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Edit Project</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectForm
            projectId={id}
            initialData={{
              client_name: project.client_name,
              contract_reference: project.contract_reference ?? undefined,
              start_date: new Date(project.start_date).toISOString().split("T")[0],
              end_date: project.end_date ? new Date(project.end_date).toISOString().split("T")[0] : undefined,
              budget_cents: project.budget_cents,
              committed_hours: Number(project.committed_hours),
              hourly_rate_cents: project.hourly_rate_cents,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}

async function getProject(id: string) {
  "use cache";
  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = createServerSupabase();
  const { data } = await supabase.from("projects").select("*").eq("id", id).single();
  return data;
}
