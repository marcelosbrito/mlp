import { ProjectForm } from "@/components/project-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * New project page — Form to register a new project.
 */
export default function NewProjectPage() {
  return (
    <div className="flex flex-1 flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold tracking-tight">New Project</h1>

      <Card>
        <CardHeader>
          <CardTitle>Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectForm />
        </CardContent>
      </Card>
    </div>
  );
}
