import { redirect } from "next/navigation";
import { ProjectDetailClient } from "@/components/projects/ProjectDetailClient";
import { createClient } from "@/lib/supabase/server";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return <ProjectDetailClient userId={user.id} projectId={id} />;
}
