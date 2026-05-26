import { redirect } from "next/navigation";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function NewProjectPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Add project</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Capture the product idea, technical plan, launch links, and target date.
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Project details</CardTitle>
        </CardHeader>
        <CardContent>
          <ProjectForm
            userId={user.id}
            submitLabel="Create project"
            navigateToProjectOnCreate
          />
        </CardContent>
      </Card>
    </div>
  );
}
