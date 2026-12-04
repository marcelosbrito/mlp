import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

/**
 * Home page — List all projects with a link to create new.
 */
export default async function HomePage() {
  const projects = await getProjects();

  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
        <Link href="/projects/new">
          <Button>New Project</Button>
        </Link>
      </div>

      {(!projects || projects.length === 0) && (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No projects yet. Create one to get started.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects?.map((project) => (
          <Link key={String(project.id)} href={`/projects/${project.id}`}>
            <Card className="hover:bg-muted/50 transition-colors">
              <CardHeader>
                <CardTitle>{project.client_name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-1">
                {project.contract_reference && (
                  <p>Ref: {project.contract_reference}</p>
                )}
                <p>
                  Budget: ${(project.budget_cents / 100).toLocaleString()} ·{" "}
                  {Number(project.committed_hours).toLocaleString()}h committed
                </p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}

async function getProjects() {
  "use cache";
  const { createServerSupabase } = await import("@/lib/supabase/server");
  const supabase = createServerSupabase();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });
  return data;
}
