"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Circle,
  Clipboard,
  Download,
  ExternalLink,
  FolderGit2,
  LibraryBig,
  ListChecks,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useForm } from "react-hook-form";
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import { Markdown } from "@/components/ui/markdown";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MetricCard } from "@/components/ui/metric-card";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { PageSkeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { logActivity } from "@/lib/activity";
import {
  exportProjectMarkdown,
  exportProjectReadme,
  generateContentDraft,
} from "@/lib/exportMarkdown";
import { useRecentProjects } from "@/lib/hooks/useRecentProjects";
import { createClient } from "@/lib/supabase/client";
import {
  contentPlanSchema,
  type ContentPlanFormValues,
} from "@/lib/validations/content.schema";
import {
  libraryNoteSchema,
  type LibraryNoteFormValues,
} from "@/lib/validations/library.schema";
import {
  readmeItemSchema,
  type ReadmeItemFormValues,
} from "@/lib/validations/readme.schema";
import { todoSchema, type TodoFormValues } from "@/lib/validations/todo.schema";
import {
  calculatePercent,
  contentStatusClass,
  daysSince,
  formatDate,
  formatLabel,
  platformClass,
  priorityClass,
  statusClass,
} from "@/lib/utils";
import type { TablesInsert, TablesUpdate } from "@/types/database";
import {
  CAROUSEL_TEMPLATE,
  CONTENT_PLATFORMS,
  CONTENT_STATUSES,
  CONTENT_TYPES,
  PROJECT_PRIORITIES,
  REEL_TEMPLATE,
  type ContentPlan,
  type LibraryNote,
  type Project,
  type ReadmeChecklistItem,
  type Todo,
} from "@/types/project";
import { ProjectForm } from "./ProjectForm";

type ProjectDetailClientProps = {
  userId: string;
  projectId: string;
};

type TabId =
  | "overview"
  | "todos"
  | "readme"
  | "content"
  | "library"
  | "analytics"
  | "export";

const tabs: { id: TabId; label: string; icon: React.ElementType }[] = [
  { id: "overview", label: "Overview", icon: ExternalLink },
  { id: "todos", label: "Todos", icon: CheckCircle2 },
  { id: "readme", label: "README Checklist", icon: ListChecks },
  { id: "content", label: "Content Plan", icon: CalendarDays },
  { id: "library", label: "Library Notes", icon: LibraryBig },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "export", label: "Export", icon: Download },
];

const chartColors = ["#2dd4bf", "#38bdf8", "#fbbf24", "#a78bfa", "#34d399"];

export function ProjectDetailClient({
  userId,
  projectId,
}: ProjectDetailClientProps) {
  const supabase = createClient();
  const { pushRecent } = useRecentProjects();
  const [project, setProject] = useState<Project | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [readmeItems, setReadmeItems] = useState<ReadmeChecklistItem[]>([]);
  const [contentPlans, setContentPlans] = useState<ContentPlan[]>([]);
  const [libraryNotes, setLibraryNotes] = useState<LibraryNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [editProjectOpen, setEditProjectOpen] = useState(false);

  async function loadProject() {
    setLoading(true);
    const [projectResult, todoResult, readmeResult, contentResult, libraryResult] =
      await Promise.all([
        supabase.from("projects").select("*").eq("id", projectId).single(),
        supabase
          .from("todos")
          .select("*")
          .eq("project_id", projectId)
          .order("created_at", { ascending: false }),
        supabase
          .from("readme_checklist_items")
          .select("*")
          .eq("project_id", projectId)
          .order("created_at", { ascending: true }),
        supabase
          .from("content_plans")
          .select("*")
          .eq("project_id", projectId)
          .order("created_at", { ascending: false }),
        supabase
          .from("library_notes")
          .select("*")
          .eq("project_id", projectId)
          .order("created_at", { ascending: false }),
      ]);

    if (projectResult.error) {
      toast.error(projectResult.error.message);
      setProject(null);
    } else {
      setProject(projectResult.data);
    }
    if (!todoResult.error) setTodos(todoResult.data);
    if (!readmeResult.error) setReadmeItems(readmeResult.data);
    if (!contentResult.error) setContentPlans(contentResult.data);
    if (!libraryResult.error) setLibraryNotes(libraryResult.data);
    setLoading(false);
  }

  useEffect(() => {
    void loadProject();
    pushRecent(projectId);
  }, [projectId]);

  const readmePercent = calculatePercent(
    readmeItems.filter((item) => item.completed).length,
    readmeItems.length,
  );
  const todoPercent = calculatePercent(
    todos.filter((todo) => todo.completed).length,
    todos.length,
  );

  if (loading) return <PageSkeleton />;

  if (!project) {
    return (
      <EmptyState
        icon={ExternalLink}
        title="Project not found"
        description="This project may have been deleted or you may not have access to it."
        action={
          <Link href="/projects" className={buttonVariants()}>
            Back to projects
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={statusClass[project.status]}>
              {formatLabel(project.status)}
            </Badge>
            <Badge className={priorityClass[project.priority]}>
              {formatLabel(project.priority)}
            </Badge>
          </div>
          <h1 className="mt-3 text-3xl font-semibold tracking-normal text-balance">
            {project.title}
          </h1>
          <div className="mt-2 max-w-3xl text-muted-foreground">
            <Markdown
              text={project.description}
              fallback="No project description yet."
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.github_url ? (
            <Link
              href={project.github_url}
              target="_blank"
              className={buttonVariants({ variant: "outline" })}
            >
              <FolderGit2 className="size-4" />
              GitHub
            </Link>
          ) : null}
          {project.live_demo_url ? (
            <Link
              href={project.live_demo_url}
              target="_blank"
              className={buttonVariants({ variant: "outline" })}
            >
              <ExternalLink className="size-4" />
              Demo
            </Link>
          ) : null}
          <Button type="button" onClick={() => setEditProjectOpen(true)}>
            <Pencil className="size-4" />
            Edit project
          </Button>
        </div>
      </div>

      <Card className="p-2">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                type="button"
                variant={activeTab === tab.id ? "secondary" : "ghost"}
                className="shrink-0"
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon className="size-4" />
                {tab.label}
              </Button>
            );
          })}
        </div>
      </Card>

      {activeTab === "overview" ? (
        <OverviewPanel
          project={project}
          todoPercent={todoPercent}
          readmePercent={readmePercent}
          contentCount={contentPlans.length}
          libraryCount={libraryNotes.length}
        />
      ) : null}
      {activeTab === "todos" ? (
        <TodosPanel
          project={project}
          userId={userId}
          todos={todos}
          onChanged={loadProject}
        />
      ) : null}
      {activeTab === "readme" ? (
        <ReadmePanel
          project={project}
          userId={userId}
          items={readmeItems}
          onChanged={loadProject}
        />
      ) : null}
      {activeTab === "content" ? (
        <ContentPanel
          project={project}
          userId={userId}
          plans={contentPlans}
          onChanged={loadProject}
        />
      ) : null}
      {activeTab === "library" ? (
        <LibraryPanel
          project={project}
          userId={userId}
          notes={libraryNotes}
          onChanged={loadProject}
        />
      ) : null}
      {activeTab === "analytics" ? (
        <ProjectAnalyticsPanel
          project={project}
          todos={todos}
          readmeItems={readmeItems}
          contentPlans={contentPlans}
        />
      ) : null}
      {activeTab === "export" ? (
        <ExportPanel
          project={project}
          todos={todos}
          readmeItems={readmeItems}
          contentPlans={contentPlans}
          libraryNotes={libraryNotes}
        />
      ) : null}

      <Modal
        title="Edit project"
        open={editProjectOpen}
        onOpenChange={setEditProjectOpen}
      >
        <ProjectForm
          userId={userId}
          initialProject={project}
          submitLabel="Update project"
          onSuccess={(updatedProject) => {
            setProject(updatedProject);
            setEditProjectOpen(false);
          }}
        />
      </Modal>
    </div>
  );
}

function OverviewPanel({
  project,
  todoPercent,
  readmePercent,
  contentCount,
  libraryCount,
}: {
  project: Project;
  todoPercent: number;
  readmePercent: number;
  contentCount: number;
  libraryCount: number;
}) {
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_0.75fr]">
      <Card>
        <CardHeader>
          <CardTitle>Project overview</CardTitle>
          <CardDescription>Core product and development context.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <InfoBlock title="Problem" value={project.problem} markdown />
            <InfoBlock title="Solution" value={project.solution} markdown />
          </div>
          <div>
            <p className="text-sm font-medium">Tech stack</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {project.tech_stack?.length ? (
                project.tech_stack.map((tech) => (
                  <Badge key={tech} tone="muted">
                    {tech}
                  </Badge>
                ))
              ) : (
                <span className="text-sm text-muted-foreground">No stack added yet.</span>
              )}
            </div>
          </div>
          <Progress value={project.progress} label="Development progress" />
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
        <MetricCard title="Todo completion" value={`${todoPercent}%`} icon={CheckCircle2} />
        <MetricCard title="README readiness" value={`${readmePercent}%`} icon={ListChecks} />
        <MetricCard title="Content plans" value={contentCount} icon={CalendarDays} />
        <MetricCard title="Library notes" value={libraryCount} icon={LibraryBig} />
      </div>

      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>Dates and links</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-4">
          <InfoBlock title="Started" value={formatDate(project.start_date)} />
          <InfoBlock title="Target publish" value={formatDate(project.publish_date)} />
          <InfoBlock title="Category" value={project.category || "No category"} />
          <InfoBlock title="Days since start" value={daysSince(project.start_date)} />
        </CardContent>
      </Card>
    </div>
  );
}

function InfoBlock({
  title,
  value,
  markdown = false,
}: {
  title: string;
  value?: string | null;
  markdown?: boolean;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      {markdown ? (
        <div className="mt-2">
          <Markdown text={value} fallback="Not added yet." />
        </div>
      ) : (
        <p className="mt-2 text-sm leading-6">{value || "Not added yet."}</p>
      )}
    </div>
  );
}

function TodosPanel({
  project,
  userId,
  todos,
  onChanged,
}: {
  project: Project;
  userId: string;
  todos: Todo[];
  onChanged: () => Promise<void>;
}) {
  const supabase = createClient();
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [editing, setEditing] = useState<Todo | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<TodoFormValues>({
    resolver: zodResolver(todoSchema),
    defaultValues: { title: "", description: "", priority: "medium", due_date: "" },
  });

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function clearSelection() {
    setSelected(new Set());
  }

  async function bulkComplete() {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const { error } = await supabase
      .from("todos")
      .update({ completed: true })
      .in("id", ids);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${ids.length} todo${ids.length === 1 ? "" : "s"} completed.`);
    clearSelection();
    await onChanged();
  }

  async function bulkReopen() {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const { error } = await supabase
      .from("todos")
      .update({ completed: false })
      .in("id", ids);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${ids.length} todo${ids.length === 1 ? "" : "s"} reopened.`);
    clearSelection();
    await onChanged();
  }

  async function bulkDelete() {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    if (!window.confirm(`Delete ${ids.length} todo${ids.length === 1 ? "" : "s"}?`)) return;
    const { error } = await supabase.from("todos").delete().in("id", ids);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${ids.length} todo${ids.length === 1 ? "" : "s"} deleted.`);
    clearSelection();
    await onChanged();
  }

  async function bulkPriority(priority: Todo["priority"]) {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const { error } = await supabase
      .from("todos")
      .update({ priority })
      .in("id", ids);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Priority set to ${priority} for ${ids.length} todo${ids.length === 1 ? "" : "s"}.`);
    clearSelection();
    await onChanged();
  }

  useEffect(() => {
    reset({
      title: editing?.title ?? "",
      description: editing?.description ?? "",
      priority: editing?.priority ?? "medium",
      due_date: editing?.due_date ?? "",
    });
  }, [editing, reset]);

  const visibleTodos = todos.filter((todo) => {
    if (filter === "completed") return todo.completed;
    if (filter === "active") return !todo.completed;
    return true;
  });

  async function onSubmit(values: TodoFormValues) {
    if (editing) {
      const payload: TablesUpdate<"todos"> = {
        title: values.title,
        description: values.description || null,
        priority: values.priority,
        due_date: values.due_date || null,
      };
      const { error } = await supabase.from("todos").update(payload).eq("id", editing.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      await logActivity(supabase, { projectId: project.id, userId, action: `Updated todo: ${values.title}` });
      toast.success("Todo updated.");
      setEditing(null);
    } else {
      const payload: TablesInsert<"todos"> = {
        project_id: project.id,
        user_id: userId,
        title: values.title,
        description: values.description || null,
        priority: values.priority,
        due_date: values.due_date || null,
      };
      const { error } = await supabase.from("todos").insert(payload);
      if (error) {
        toast.error(error.message);
        return;
      }
      await logActivity(supabase, { projectId: project.id, userId, action: `Added todo: ${values.title}` });
      toast.success("Todo added.");
    }
    reset({ title: "", description: "", priority: "medium", due_date: "" });
    await onChanged();
  }

  async function toggleTodo(todo: Todo) {
    const { error } = await supabase
      .from("todos")
      .update({ completed: !todo.completed })
      .eq("id", todo.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await logActivity(supabase, {
      projectId: project.id,
      userId,
      action: `${todo.completed ? "Reopened" : "Completed"} todo: ${todo.title}`,
    });
    await onChanged();
  }

  async function deleteTodo(todo: Todo) {
    const { error } = await supabase.from("todos").delete().eq("id", todo.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Todo deleted.");
    await onChanged();
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit todo" : "Add todo"}</CardTitle>
          <CardDescription>Track real development tasks, not just notes.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <Field label="Title" error={errors.title?.message}>
              <Input placeholder="Build Supabase auth flow" {...register("title")} />
            </Field>
            <Field label="Description" error={errors.description?.message}>
              <Textarea rows={3} {...register("description")} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Priority" error={errors.priority?.message}>
                <Select {...register("priority")}>
                  {PROJECT_PRIORITIES.map((priority) => (
                    <option key={priority} value={priority}>
                      {formatLabel(priority)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Due date" error={errors.due_date?.message}>
                <div className="space-y-2">
                  <Input type="date" {...register("due_date")} />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setValue("due_date", new Date().toISOString().slice(0, 10))}
                      className="text-xs text-primary hover:underline"
                    >
                      Today
                    </button>
                    <span className="text-xs text-muted-foreground">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "due_date",
                          new Date(Date.now() + 86400000).toISOString().slice(0, 10),
                        )
                      }
                      className="text-xs text-primary hover:underline"
                    >
                      Tomorrow
                    </button>
                    <span className="text-xs text-muted-foreground">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "due_date",
                          new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
                        )
                      }
                      className="text-xs text-primary hover:underline"
                    >
                      +1 week
                    </button>
                  </div>
                </div>
              </Field>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isSubmitting}>
                <Plus className="size-4" />
                {editing ? "Update todo" : "Add todo"}
              </Button>
              {editing ? (
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle>Todo list</CardTitle>
            <CardDescription>
              {todos.filter((todo) => todo.completed).length}/{todos.length} tasks completed.
            </CardDescription>
          </div>
          <Select className="w-full sm:w-40" value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
          </Select>
        </CardHeader>

        {selected.size > 0 ? (
          <div className="animate-slide-up mx-5 mb-4 flex flex-wrap items-center gap-2 rounded-md border border-primary/30 bg-primary/5 p-3">
            <span className="text-sm font-medium">
              {selected.size} selected
            </span>
            <div className="ml-auto flex flex-wrap gap-1">
              <Button type="button" size="sm" variant="outline" onClick={() => void bulkComplete()}>
                <CheckCircle2 className="size-3.5" />
                Complete
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => void bulkReopen()}>
                <Circle className="size-3.5" />
                Reopen
              </Button>
              <Select
                className="h-8 w-32 py-0 text-xs"
                value=""
                onChange={(e) => {
                  const v = e.target.value;
                  if (v) void bulkPriority(v as Todo["priority"]);
                }}
              >
                <option value="" disabled>Set priority</option>
                {PROJECT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>{formatLabel(p)}</option>
                ))}
              </Select>
              <Button type="button" size="sm" variant="outline" onClick={() => void bulkDelete()}>
                <Trash2 className="size-3.5 text-destructive" />
                Delete
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={clearSelection}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}

        <CardContent className="space-y-3">
          {visibleTodos.length ? (
            visibleTodos.map((todo) => {
              const today = new Date().toISOString().slice(0, 10);
              const overdue = !todo.completed && todo.due_date && todo.due_date < today;
              const dueToday = !todo.completed && todo.due_date === today;
              return (
              <div
                key={todo.id}
                className={
                  selected.has(todo.id)
                    ? "rounded-lg border border-primary/40 bg-primary/5 p-4"
                    : overdue
                    ? "rounded-lg border border-rose-500/40 bg-rose-500/5 p-4"
                    : dueToday
                    ? "rounded-lg border border-amber-500/40 bg-amber-500/5 p-4"
                    : "rounded-lg border border-border bg-background/60 p-4"
                }
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1.5 size-4 cursor-pointer accent-primary"
                    checked={selected.has(todo.id)}
                    onChange={() => toggleSelect(todo.id)}
                    aria-label="Select todo for bulk action"
                  />
                  <button
                    type="button"
                    className={overdue ? "mt-1 text-rose-400" : "mt-1 text-primary"}
                    onClick={() => void toggleTodo(todo)}
                    aria-label={todo.completed ? "Mark active" : "Mark complete"}
                  >
                    {todo.completed ? <CheckCircle2 className="size-5" /> : <Circle className="size-5" />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={todo.completed ? "font-medium line-through text-muted-foreground" : "font-medium"}>
                      {todo.title}
                    </p>
                    {todo.description ? (
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{todo.description}</p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Badge className={priorityClass[todo.priority]}>{formatLabel(todo.priority)}</Badge>
                      <Badge
                        className={
                          overdue
                            ? "border-rose-500/40 bg-rose-500/15 text-rose-200"
                            : dueToday
                            ? "border-amber-500/40 bg-amber-500/15 text-amber-100"
                            : ""
                        }
                        tone={overdue || dueToday ? undefined : "muted"}
                      >
                        {overdue ? "Overdue · " : dueToday ? "Today · " : "Due "}
                        {formatDate(todo.due_date)}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => setEditing(todo)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => void deleteTodo(todo)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </div>
              );
            })
          ) : (
            <EmptyState
              icon={CheckCircle2}
              title="No todos in this view"
              description="Add implementation work, QA steps, deployment checks, or portfolio polish tasks."
              className="min-h-56"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ReadmePanel({
  project,
  userId,
  items,
  onChanged,
}: {
  project: Project;
  userId: string;
  items: ReadmeChecklistItem[];
  onChanged: () => Promise<void>;
}) {
  const supabase = createClient();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<ReadmeItemFormValues>({
      resolver: zodResolver(readmeItemSchema),
      defaultValues: { label: "" },
    });
  const readiness = calculatePercent(items.filter((item) => item.completed).length, items.length);

  async function onSubmit(values: ReadmeItemFormValues) {
    const { error } = await supabase.from("readme_checklist_items").insert({
      project_id: project.id,
      user_id: userId,
      label: values.label,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    await logActivity(supabase, { projectId: project.id, userId, action: `Added README item: ${values.label}` });
    toast.success("README item added.");
    reset();
    await onChanged();
  }

  async function toggleItem(item: ReadmeChecklistItem) {
    const { error } = await supabase
      .from("readme_checklist_items")
      .update({ completed: !item.completed })
      .eq("id", item.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await onChanged();
  }

  async function deleteItem(item: ReadmeChecklistItem) {
    const { error } = await supabase
      .from("readme_checklist_items")
      .delete()
      .eq("id", item.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("README item deleted.");
    await onChanged();
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.75fr_1.25fr]">
      <Card>
        <CardHeader>
          <CardTitle>README readiness</CardTitle>
          <CardDescription>Prepare the project page before publishing.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Progress value={readiness} label="README readiness" />
          <form className="space-y-3" onSubmit={handleSubmit(onSubmit)}>
            <Field label="Custom checklist item" error={errors.label?.message}>
              <Input placeholder="API documentation" {...register("label")} />
            </Field>
            <Button type="submit" disabled={isSubmitting}>
              <Plus className="size-4" />
              Add item
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Checklist</CardTitle>
          <CardDescription>Default items plus your custom README needs.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.length ? (
            items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 rounded-lg border border-border bg-background/60 p-4">
                <button type="button" className="text-primary" onClick={() => void toggleItem(item)}>
                  {item.completed ? <CheckCircle2 className="size-5" /> : <Circle className="size-5" />}
                </button>
                <p className={item.completed ? "flex-1 line-through text-muted-foreground" : "flex-1"}>
                  {item.label}
                </p>
                <Button type="button" variant="ghost" size="icon" onClick={() => void deleteItem(item)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            ))
          ) : (
            <EmptyState
              icon={ListChecks}
              title="No README checklist yet"
              description="Add checklist items for installation, screenshots, usage, license, and future improvements."
              className="min-h-56"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ContentPanel({
  project,
  userId,
  plans,
  onChanged,
}: {
  project: Project;
  userId: string;
  plans: ContentPlan[];
  onChanged: () => Promise<void>;
}) {
  const supabase = createClient();
  const [editing, setEditing] = useState<ContentPlan | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContentPlanFormValues>({
    resolver: zodResolver(contentPlanSchema),
    defaultValues: {
      platform: "instagram",
      content_type: "reel",
      hook: "",
      caption: "",
      hashtags: "",
      script: "",
      status: "idea",
      publish_date: "",
    },
  });

  useEffect(() => {
    reset({
      platform: editing?.platform ?? "instagram",
      content_type: editing?.content_type ?? "reel",
      hook: editing?.hook ?? "",
      caption: editing?.caption ?? "",
      hashtags: editing?.hashtags ?? "",
      script: editing?.script ?? "",
      status: editing?.status ?? "idea",
      publish_date: editing?.publish_date ?? "",
    });
  }, [editing, reset]);

  function applyReelTemplate() {
    setValue("platform", "instagram");
    setValue("content_type", "reel");
    setValue("hook", `${project.title} projesini nasil gelistirdim?`);
    setValue("script", REEL_TEMPLATE.map((item) => `${item}: `).join("\n"));
  }

  function applyCarouselTemplate() {
    setValue("platform", "instagram");
    setValue("content_type", "carousel");
    setValue("hook", `${project.title} proje notlari`);
    setValue("script", CAROUSEL_TEMPLATE.map((item) => `${item}: `).join("\n"));
  }

  function generateDraft() {
    const draft = generateContentDraft(project);
    setValue("platform", "instagram");
    setValue("content_type", "reel");
    setValue("hook", `${project.title} adinda bir uygulama gelistirdim`);
    setValue("caption", draft);
    setValue("script", draft);
    toast.success("Local content draft generated.");
  }

  async function onSubmit(values: ContentPlanFormValues) {
    const payload = {
      platform: values.platform,
      content_type: values.content_type,
      hook: values.hook || null,
      caption: values.caption || null,
      hashtags: values.hashtags || null,
      script: values.script || null,
      status: values.status,
      publish_date: values.publish_date || null,
    };

    if (editing) {
      const { error } = await supabase
        .from("content_plans")
        .update(payload)
        .eq("id", editing.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      await logActivity(supabase, { projectId: project.id, userId, action: `Updated content plan: ${values.hook || values.content_type}` });
      setEditing(null);
      toast.success("Content plan updated.");
    } else {
      const insertPayload: TablesInsert<"content_plans"> = {
        ...payload,
        project_id: project.id,
        user_id: userId,
      };
      const { error } = await supabase.from("content_plans").insert(insertPayload);
      if (error) {
        toast.error(error.message);
        return;
      }
      await logActivity(supabase, { projectId: project.id, userId, action: `Added content plan: ${values.hook || values.content_type}` });
      toast.success("Content plan added.");
    }
    reset();
    await onChanged();
  }

  async function quickStatus(plan: ContentPlan, status: ContentPlan["status"]) {
    const { error } = await supabase.from("content_plans").update({ status }).eq("id", plan.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    await onChanged();
  }

  async function deletePlan(plan: ContentPlan) {
    const { error } = await supabase.from("content_plans").delete().eq("id", plan.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Content plan deleted.");
    await onChanged();
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit content plan" : "Add content plan"}</CardTitle>
          <CardDescription>Plan reels, carousels, posts, hooks, captions, and scripts.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={applyReelTemplate}>
              <Sparkles className="size-4" />
              Reel template
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={applyCarouselTemplate}>
              <Sparkles className="size-4" />
              Carousel template
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={generateDraft}>
              <Sparkles className="size-4" />
              Generate Content Draft
            </Button>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Platform" error={errors.platform?.message}>
                <Select {...register("platform")}>
                  {CONTENT_PLATFORMS.map((platform) => (
                    <option key={platform} value={platform}>{formatLabel(platform)}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Type" error={errors.content_type?.message}>
                <Select {...register("content_type")}>
                  {CONTENT_TYPES.map((type) => (
                    <option key={type} value={type}>{formatLabel(type)}</option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Hook" error={errors.hook?.message}>
              <Input placeholder="I built this to solve..." {...register("hook")} />
            </Field>
            <Field label="Caption" error={errors.caption?.message}>
              <Textarea rows={4} {...register("caption")} />
            </Field>
            <Field label="Video script / carousel outline" error={errors.script?.message}>
              <Textarea rows={7} {...register("script")} />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Hashtags" error={errors.hashtags?.message}>
                <Input placeholder="#nextjs #supabase" {...register("hashtags")} />
              </Field>
              <Field label="Status" error={errors.status?.message}>
                <Select {...register("status")}>
                  {CONTENT_STATUSES.map((status) => (
                    <option key={status} value={status}>{formatLabel(status)}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Publish date" error={errors.publish_date?.message}>
                <div className="space-y-2">
                  <Input type="date" {...register("publish_date")} />
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setValue("publish_date", new Date().toISOString().slice(0, 10))}
                      className="text-xs text-primary hover:underline"
                    >
                      Today
                    </button>
                    <span className="text-xs text-muted-foreground">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "publish_date",
                          new Date(Date.now() + 86400000).toISOString().slice(0, 10),
                        )
                      }
                      className="text-xs text-primary hover:underline"
                    >
                      Tomorrow
                    </button>
                    <span className="text-xs text-muted-foreground">·</span>
                    <button
                      type="button"
                      onClick={() =>
                        setValue(
                          "publish_date",
                          new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
                        )
                      }
                      className="text-xs text-primary hover:underline"
                    >
                      +1 week
                    </button>
                  </div>
                </div>
              </Field>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={isSubmitting}>
                <Plus className="size-4" />
                {editing ? "Update plan" : "Add plan"}
              </Button>
              {editing ? (
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Content plans</CardTitle>
          <CardDescription>Quickly move ideas through draft, record, edit, and publish.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {plans.length ? (
            plans.map((plan) => (
              <div key={plan.id} className="rounded-lg border border-border bg-background/60 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={platformClass[plan.platform]}>{formatLabel(plan.platform)}</Badge>
                  <Badge className={contentStatusClass[plan.status]}>{formatLabel(plan.status)}</Badge>
                  <Badge tone="muted">{formatLabel(plan.content_type)}</Badge>
                  <Badge tone="muted">{formatDate(plan.publish_date)}</Badge>
                </div>
                <p className="mt-3 font-medium">{plan.hook || "No hook yet"}</p>
                <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                  {plan.caption || plan.script || "No caption or script yet."}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Select
                    className="w-40"
                    value={plan.status}
                    onChange={(event) => void quickStatus(plan, event.target.value as ContentPlan["status"])}
                  >
                    {CONTENT_STATUSES.map((status) => (
                      <option key={status} value={status}>{formatLabel(status)}</option>
                    ))}
                  </Select>
                  <Button type="button" variant="ghost" size="icon" onClick={() => setEditing(plan)}>
                    <Pencil className="size-4" />
                  </Button>
                  <Button type="button" variant="ghost" size="icon" onClick={() => void deletePlan(plan)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="No content plans yet"
              description="Create launch reels, carousels, LinkedIn posts, or short-form scripts tied to this project."
              className="min-h-56"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function LibraryPanel({
  project,
  userId,
  notes,
  onChanged,
}: {
  project: Project;
  userId: string;
  notes: LibraryNote[];
  onChanged: () => Promise<void>;
}) {
  const supabase = createClient();
  const [editing, setEditing] = useState<LibraryNote | null>(null);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<LibraryNoteFormValues>({
      resolver: zodResolver(libraryNoteSchema),
      defaultValues: {
        name: "",
        what_is_it: "",
        what_does_it_do: "",
        why_used: "",
        advantages: "",
        project_role: "",
        result: "",
      },
    });

  useEffect(() => {
    reset({
      name: editing?.name ?? "",
      what_is_it: editing?.what_is_it ?? "",
      what_does_it_do: editing?.what_does_it_do ?? "",
      why_used: editing?.why_used ?? "",
      advantages: editing?.advantages ?? "",
      project_role: editing?.project_role ?? "",
      result: editing?.result ?? "",
    });
  }, [editing, reset]);

  async function onSubmit(values: LibraryNoteFormValues) {
    const payload = {
      name: values.name,
      what_is_it: values.what_is_it || null,
      what_does_it_do: values.what_does_it_do || null,
      why_used: values.why_used || null,
      advantages: values.advantages || null,
      project_role: values.project_role || null,
      result: values.result || null,
    };

    if (editing) {
      const { error } = await supabase.from("library_notes").update(payload).eq("id", editing.id);
      if (error) {
        toast.error(error.message);
        return;
      }
      await logActivity(supabase, { projectId: project.id, userId, action: `Updated library note: ${values.name}` });
      setEditing(null);
      toast.success("Library note updated.");
    } else {
      const insertPayload: TablesInsert<"library_notes"> = {
        ...payload,
        project_id: project.id,
        user_id: userId,
      };
      const { error } = await supabase.from("library_notes").insert(insertPayload);
      if (error) {
        toast.error(error.message);
        return;
      }
      await logActivity(supabase, { projectId: project.id, userId, action: `Added library note: ${values.name}` });
      toast.success("Library note added.");
    }
    reset();
    await onChanged();
  }

  async function deleteNote(note: LibraryNote) {
    const { error } = await supabase.from("library_notes").delete().eq("id", note.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Library note deleted.");
    await onChanged();
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editing ? "Edit library note" : "Add library note"}</CardTitle>
          <CardDescription>Turn technologies into educational carousel material.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <Field label="Library / technology name" error={errors.name?.message}>
              <Input placeholder="Electron, pypdf, Supabase..." {...register("name")} />
            </Field>
            <Field label="What is it?" error={errors.what_is_it?.message}>
              <Textarea rows={3} {...register("what_is_it")} />
            </Field>
            <Field label="What does it do?" error={errors.what_does_it_do?.message}>
              <Textarea rows={3} {...register("what_does_it_do")} />
            </Field>
            <Field label="Why did I use it?" error={errors.why_used?.message}>
              <Textarea rows={3} {...register("why_used")} />
            </Field>
            <Field label="Advantages" error={errors.advantages?.message}>
              <Textarea rows={3} {...register("advantages")} />
            </Field>
            <Field label="Role in this project" error={errors.project_role?.message}>
              <Textarea rows={3} {...register("project_role")} />
            </Field>
            <Field label="Result / conclusion" error={errors.result?.message}>
              <Textarea rows={3} {...register("result")} />
            </Field>
            <div className="flex gap-2">
              <Button type="submit" disabled={isSubmitting}>
                <Plus className="size-4" />
                {editing ? "Update note" : "Add note"}
              </Button>
              {editing ? (
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Library notes</CardTitle>
          <CardDescription>Reusable content for “What is this library?” posts.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {notes.length ? (
            notes.map((note) => (
              <div key={note.id} className="rounded-lg border border-border bg-background/60 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold">{note.name}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {note.what_is_it || note.what_does_it_do || "No details yet."}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => setEditing(note)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => void deleteNote(note)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <InfoBlock title="Why used" value={note.why_used} />
                  <InfoBlock title="Project role" value={note.project_role} />
                </div>
              </div>
            ))
          ) : (
            <EmptyState
              icon={LibraryBig}
              title="No library notes yet"
              description="Add educational notes for libraries, frameworks, APIs, or tools used in this project."
              className="min-h-56"
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ProjectAnalyticsPanel({
  project,
  todos,
  readmeItems,
  contentPlans,
}: {
  project: Project;
  todos: Todo[];
  readmeItems: ReadmeChecklistItem[];
  contentPlans: ContentPlan[];
}) {
  const todoPercent = calculatePercent(todos.filter((todo) => todo.completed).length, todos.length);
  const readmePercent = calculatePercent(readmeItems.filter((item) => item.completed).length, readmeItems.length);
  const statusData = CONTENT_STATUSES.map((status) => ({
    name: formatLabel(status),
    value: contentPlans.filter((plan) => plan.status === status).length,
  })).filter((item) => item.value > 0);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <MetricCard title="Todo completion" value={`${todoPercent}%`} icon={CheckCircle2} />
        <MetricCard title="README readiness" value={`${readmePercent}%`} icon={ListChecks} />
        <MetricCard title="Project progress" value={`${project.progress}%`} icon={BarChart3} />
        <MetricCard title="Days since start" value={daysSince(project.start_date)} icon={CalendarDays} />
        <MetricCard title="Content items" value={contentPlans.length} icon={CalendarDays} />
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Completion mix</CardTitle>
            <CardDescription>Task, README, and project progress in one view.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={todoPercent} label="Todos" />
            <Progress value={readmePercent} label="README" />
            <Progress value={project.progress} label="Project progress" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Content status distribution</CardTitle>
            <CardDescription>Where your launch content sits right now.</CardDescription>
          </CardHeader>
          <CardContent>
            {statusData.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={96}>
                      {statusData.map((entry, index) => (
                        <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState
                icon={CalendarDays}
                title="No content data"
                description="Add content plans to see distribution by status."
                className="min-h-56"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ExportPanel({
  project,
  todos,
  readmeItems,
  contentPlans,
  libraryNotes,
}: {
  project: Project;
  todos: Todo[];
  readmeItems: ReadmeChecklistItem[];
  contentPlans: ContentPlan[];
  libraryNotes: LibraryNote[];
}) {
  const [format, setFormat] = useState<"markdown" | "json" | "readme">("markdown");

  const markdown = useMemo(
    () => exportProjectMarkdown({ project, todos, readmeItems, contentPlans, libraryNotes }),
    [contentPlans, libraryNotes, project, readmeItems, todos],
  );

  const readme = useMemo(
    () => exportProjectReadme({ project, readmeItems, libraryNotes }),
    [libraryNotes, project, readmeItems],
  );

  const jsonContent = useMemo(
    () =>
      JSON.stringify(
        { project, todos, readmeItems, contentPlans, libraryNotes, exportedAt: new Date().toISOString() },
        null,
        2,
      ),
    [contentPlans, libraryNotes, project, readmeItems, todos],
  );

  const content =
    format === "markdown" ? markdown : format === "readme" ? readme : jsonContent;

  const formatLabels: Record<typeof format, string> = {
    markdown: "Markdown",
    readme: "README",
    json: "JSON",
  };

  async function copyContent() {
    await navigator.clipboard.writeText(content);
    toast.success(`${formatLabels[format]} copied.`);
  }

  function downloadContent() {
    const slug = project.slug || project.title.toLowerCase().replace(/\s+/g, "-");
    let filename: string;
    let mime: string;

    if (format === "readme") {
      filename = "README.md";
      mime = "text/markdown;charset=utf-8";
    } else if (format === "markdown") {
      filename = `${slug}.md`;
      mime = "text/markdown;charset=utf-8";
    } else {
      filename = `${slug}.json`;
      mime = "application/json;charset=utf-8";
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle>Export project</CardTitle>
          <CardDescription>Export a portfolio-ready summary as Markdown or full data as JSON.</CardDescription>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="flex rounded-md border border-border p-1">
            <Button
              type="button"
              variant={format === "markdown" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setFormat("markdown")}
              title="Full project summary as Markdown"
            >
              Full MD
            </Button>
            <Button
              type="button"
              variant={format === "readme" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setFormat("readme")}
              title="GitHub-style README.md"
            >
              README
            </Button>
            <Button
              type="button"
              variant={format === "json" ? "secondary" : "ghost"}
              size="sm"
              onClick={() => setFormat("json")}
              title="Raw data as JSON"
            >
              JSON
            </Button>
          </div>
          <Button type="button" variant="outline" onClick={() => void copyContent()}>
            <Clipboard className="size-4" />
            Copy
          </Button>
          <Button type="button" onClick={downloadContent}>
            <Download className="size-4" />
            Download
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea className="min-h-[520px] font-mono text-xs" readOnly value={content} />
      </CardContent>
    </Card>
  );
}
