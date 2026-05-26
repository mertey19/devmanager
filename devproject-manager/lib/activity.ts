import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export async function logActivity(
  supabase: SupabaseClient<Database>,
  input: { projectId: string; userId: string; action: string },
) {
  await supabase.from("activity_logs").insert({
    project_id: input.projectId,
    user_id: input.userId,
    action: input.action,
  });
}
