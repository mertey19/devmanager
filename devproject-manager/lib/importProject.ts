import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, TablesInsert } from "@/types/database";

type ImportShape = {
  project?: Partial<TablesInsert<"projects">> & { title?: string };
  todos?: Array<Partial<TablesInsert<"todos">>>;
  readmeItems?: Array<Partial<TablesInsert<"readme_checklist_items">>>;
  contentPlans?: Array<Partial<TablesInsert<"content_plans">>>;
  libraryNotes?: Array<Partial<TablesInsert<"library_notes">>>;
};

export type ImportResult = {
  projectId: string;
  counts: {
    todos: number;
    readme: number;
    content: number;
    library: number;
  };
};

/**
 * Parse and validate a raw JSON string against the export shape.
 * Throws an Error with a friendly message when the payload is invalid.
 */
export function parseImportJson(raw: string): ImportShape {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Not valid JSON.");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new Error("JSON must be an object.");
  }

  const shape = parsed as ImportShape;
  if (!shape.project || typeof shape.project !== "object") {
    throw new Error("Missing 'project' object in JSON.");
  }
  if (!shape.project.title) {
    throw new Error("Project is missing a title.");
  }

  return shape;
}

/**
 * Insert a previously-exported project (and its children) under the given
 * user. IDs are regenerated server-side; the original IDs are discarded.
 */
export async function importProject(
  supabase: SupabaseClient<Database>,
  userId: string,
  data: ImportShape,
): Promise<ImportResult> {
  const p = data.project ?? {};
  const title = p.title!;
  const slugBase = (p.slug || title.toLowerCase().replace(/\s+/g, "-")).slice(0, 60);

  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      user_id: userId,
      title: `${title} (imported)`,
      slug: `${slugBase}-import-${Date.now().toString(36)}`,
      description: p.description ?? null,
      problem: p.problem ?? null,
      solution: p.solution ?? null,
      category: p.category ?? null,
      status: (p.status as TablesInsert<"projects">["status"]) ?? "idea",
      priority: (p.priority as TablesInsert<"projects">["priority"]) ?? "medium",
      github_url: p.github_url ?? null,
      live_demo_url: p.live_demo_url ?? null,
      tech_stack: p.tech_stack ?? null,
      start_date: p.start_date ?? null,
      publish_date: p.publish_date ?? null,
      progress: p.progress ?? 0,
    })
    .select()
    .single();

  if (error || !project) {
    throw new Error(error?.message ?? "Could not insert project.");
  }

  // Insert child collections in parallel, attaching the new project_id
  const todoRows = (data.todos ?? []).map((t) => ({
    project_id: project.id,
    user_id: userId,
    title: t.title ?? "Untitled todo",
    description: t.description ?? null,
    completed: t.completed ?? false,
    priority: (t.priority as TablesInsert<"todos">["priority"]) ?? "medium",
    due_date: t.due_date ?? null,
  }));

  const readmeRows = (data.readmeItems ?? []).map((r) => ({
    project_id: project.id,
    user_id: userId,
    label: r.label ?? "Item",
    completed: r.completed ?? false,
  }));

  const contentRows = (data.contentPlans ?? []).map((c) => ({
    project_id: project.id,
    user_id: userId,
    platform: (c.platform as TablesInsert<"content_plans">["platform"]) ?? "instagram",
    content_type: (c.content_type as TablesInsert<"content_plans">["content_type"]) ?? "reel",
    hook: c.hook ?? null,
    caption: c.caption ?? null,
    hashtags: c.hashtags ?? null,
    script: c.script ?? null,
    status: (c.status as TablesInsert<"content_plans">["status"]) ?? "idea",
    publish_date: c.publish_date ?? null,
  }));

  const libRows = (data.libraryNotes ?? []).map((n) => ({
    project_id: project.id,
    user_id: userId,
    name: n.name ?? "Library",
    what_is_it: n.what_is_it ?? null,
    what_does_it_do: n.what_does_it_do ?? null,
    why_used: n.why_used ?? null,
    advantages: n.advantages ?? null,
    project_role: n.project_role ?? null,
    result: n.result ?? null,
  }));

  // Run inserts in parallel; if any fail we keep the project anyway and
  // surface a partial-success message.
  const [todoRes, readmeRes, contentRes, libRes] = await Promise.all([
    todoRows.length ? supabase.from("todos").insert(todoRows) : Promise.resolve({ error: null }),
    readmeRows.length
      ? supabase.from("readme_checklist_items").insert(readmeRows)
      : Promise.resolve({ error: null }),
    contentRows.length
      ? supabase.from("content_plans").insert(contentRows)
      : Promise.resolve({ error: null }),
    libRows.length
      ? supabase.from("library_notes").insert(libRows)
      : Promise.resolve({ error: null }),
  ]);

  const failures: string[] = [];
  if (todoRes.error) failures.push(`todos (${todoRes.error.message})`);
  if (readmeRes.error) failures.push(`readme (${readmeRes.error.message})`);
  if (contentRes.error) failures.push(`content (${contentRes.error.message})`);
  if (libRes.error) failures.push(`library (${libRes.error.message})`);
  if (failures.length > 0) {
    throw new Error(`Project created but some children failed: ${failures.join(", ")}`);
  }

  await supabase.from("activity_logs").insert({
    project_id: project.id,
    user_id: userId,
    action: `Imported from JSON`,
  });

  return {
    projectId: project.id,
    counts: {
      todos: todoRows.length,
      readme: readmeRows.length,
      content: contentRows.length,
      library: libRows.length,
    },
  };
}
