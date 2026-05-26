"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Copy,
  ExternalLink,
  FolderGit2,
  LayoutGrid,
  List,
  Pencil,
  Pin,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Progress } from "@/components/ui/progress";
import { Select } from "@/components/ui/select";
import { PageSkeleton } from "@/components/ui/skeleton";
import { usePinnedProjects } from "@/lib/hooks/usePinnedProjects";
import { createClient } from "@/lib/supabase/client";
import {
  calculatePercent,
  formatDate,
  formatLabel,
  priorityClass,
  statusClass,
} from "@/lib/utils";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  type ContentPlan,
  type Project,
  type Todo,
} from "@/types/project";
import { ProjectForm } from "./ProjectForm";

type ProjectsClientProps = {
  userId: string;
};

type ViewMode = "cards" | "table";
type SortMode = "created_at" | "progress" | "publish_date";

type ProjectSummary = Project & {
  todoTotal: number;
  todoCompleted: number;
  contentCount: number;
};

export function ProjectsClient({ userId }: ProjectsClientProps) {
  const supabase = createClient();
  const { isPinned, togglePin } = usePinnedProjects();
  const [projects, setProjects] = useState<Project[]>([]);
  const [todos, setTodos] = useState<Pick<Todo, "project_id" | "completed">[]>([]);
  const [contentPlans, setContentPlans] = useState<Pick<ContentPlan, "project_id">[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [priority, setPriority] = useState("all");
  const [sort, setSort] = useState<SortMode>("created_at");
  const [view, setView] = useState<ViewMode>("cards");
  const [addOpen, setAddOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  function toggleSelectProject(id: string) {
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

  async function bulkDeleteProjects() {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    if (
      !window.confirm(
        `Delete ${ids.length} project${ids.length === 1 ? "" : "s"} and ALL related data (todos, content, notes, activity)?`,
      )
    )
      return;
    const { error } = await supabase.from("projects").delete().in("id", ids);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`${ids.length} project${ids.length === 1 ? "" : "s"} deleted.`);
    clearSelection();
    await loadProjects();
  }

  async function bulkStatusProjects(nextStatus: Project["status"]) {
    const ids = Array.from(selected);
    if (ids.length === 0) return;
    const { error } = await supabase
      .from("projects")
      .update({ status: nextStatus })
      .in("id", ids);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success(`Status set to ${nextStatus} on ${ids.length}.`);
    clearSelection();
    await loadProjects();
  }

  async function loadProjects() {
    setLoading(true);
    const [projectResult, todoResult, contentResult] = await Promise.all([
      supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("todos").select("project_id, completed"),
      supabase.from("content_plans").select("project_id"),
    ]);

    if (projectResult.error) {
      toast.error(projectResult.error.message);
    } else {
      setProjects(projectResult.data);
    }

    if (!todoResult.error) setTodos(todoResult.data);
    if (!contentResult.error) setContentPlans(contentResult.data);
    setLoading(false);
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  const categories = useMemo(
    () =>
      Array.from(
        new Set(projects.map((project) => project.category).filter(Boolean)),
      ) as string[],
    [projects],
  );

  const summaries = useMemo<ProjectSummary[]>(() => {
    return projects.map((project) => {
      const projectTodos = todos.filter((todo) => todo.project_id === project.id);
      return {
        ...project,
        todoTotal: projectTodos.length,
        todoCompleted: projectTodos.filter((todo) => todo.completed).length,
        contentCount: contentPlans.filter((plan) => plan.project_id === project.id).length,
      };
    });
  }, [contentPlans, projects, todos]);

  const filteredProjects = useMemo(() => {
    return summaries
      .filter((project) => {
        const query = search.toLowerCase();
        const matchesSearch =
          project.title.toLowerCase().includes(query) ||
          project.description?.toLowerCase().includes(query) ||
          project.tech_stack?.some((tech) => tech.toLowerCase().includes(query));
        const matchesStatus = status === "all" || project.status === status;
        const matchesCategory = category === "all" || project.category === category;
        const matchesPriority = priority === "all" || project.priority === priority;
        return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
      })
      .sort((a, b) => {
        // Pinned projects float to top
        const aPinned = isPinned(a.id);
        const bPinned = isPinned(b.id);
        if (aPinned !== bPinned) return aPinned ? -1 : 1;

        if (sort === "progress") return b.progress - a.progress;
        if (sort === "publish_date") {
          return (b.publish_date || "").localeCompare(a.publish_date || "");
        }
        return b.created_at.localeCompare(a.created_at);
      });
  }, [category, isPinned, priority, search, sort, status, summaries]);

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Delete "${project.title}" and all related todos, content plans, notes, and activity?`,
    );
    if (!confirmed) return;

    const { error } = await supabase.from("projects").delete().eq("id", project.id);
    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Project deleted.");
    await loadProjects();
  }

  async function duplicateProject(project: Project) {
    const { data, error } = await supabase
      .from("projects")
      .insert({
        user_id: userId,
        title: `${project.title} (copy)`,
        slug: `${project.slug || project.title.toLowerCase().replace(/\s+/g, "-")}-copy-${Date.now().toString(36)}`,
        description: project.description,
        problem: project.problem,
        solution: project.solution,
        category: project.category,
        status: project.status,
        priority: project.priority,
        github_url: project.github_url,
        live_demo_url: project.live_demo_url,
        tech_stack: project.tech_stack,
        progress: 0,
      })
      .select()
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }

    await supabase.from("activity_logs").insert({
      project_id: data.id,
      user_id: userId,
      action: `Duplicated from "${project.title}"`,
    });

    toast.success("Project duplicated.");
    await loadProjects();
  }

  async function quickStatusChange(project: Project, status: Project["status"]) {
    const { error } = await supabase
      .from("projects")
      .update({ status })
      .eq("id", project.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    await supabase.from("activity_logs").insert({
      project_id: project.id,
      user_id: userId,
      action: `Status changed to ${status}`,
    });

    toast.success("Status updated.");
    await loadProjects();
  }

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Projects</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Manage ideas, launch progress, GitHub links, README readiness, and content plans.
          </p>
        </div>
        <Button type="button" onClick={() => setAddOpen(true)}>
          <Plus className="size-4" />
          Add project
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 lg:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search title, description, tech..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>
          <Select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {PROJECT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {formatLabel(item)}
              </option>
            ))}
          </Select>
          <Select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
          <Select value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="all">All priorities</option>
            {PROJECT_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {formatLabel(item)}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(event) => setSort(event.target.value as SortMode)}>
            <option value="created_at">Newest first</option>
            <option value="progress">Progress</option>
            <option value="publish_date">Publish date</option>
          </Select>
          <div className="flex rounded-md border border-border p-1">
            <Button
              type="button"
              variant={view === "cards" ? "secondary" : "ghost"}
              size="icon"
              title="Cards view"
              aria-label="Cards view"
              onClick={() => setView("cards")}
            >
              <LayoutGrid className="size-4" />
            </Button>
            <Button
              type="button"
              variant={view === "table" ? "secondary" : "ghost"}
              size="icon"
              title="Table view"
              aria-label="Table view"
              onClick={() => setView("table")}
            >
              <List className="size-4" />
            </Button>
          </div>
        </div>
      </Card>

      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={Plus}
          title="No projects match this view"
          description="Add a new software project or loosen the filters to see your existing ideas."
          action={
            <Button type="button" onClick={() => setAddOpen(true)}>
              <Plus className="size-4" />
              Add project
            </Button>
          }
        />
      ) : view === "cards" ? (
        <>
          {selected.size > 0 ? (
            <div className="animate-slide-up sticky top-16 z-20 mb-2 flex flex-wrap items-center gap-2 rounded-md border border-primary/40 bg-card/90 p-3 shadow-md backdrop-blur">
              <span className="text-sm font-medium">
                {selected.size} project{selected.size === 1 ? "" : "s"} selected
              </span>
              <div className="ml-auto flex flex-wrap gap-1">
                <Select
                  className="h-8 w-40 py-0 text-xs"
                  value=""
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v) void bulkStatusProjects(v as Project["status"]);
                  }}
                >
                  <option value="" disabled>Set status</option>
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>{formatLabel(s)}</option>
                  ))}
                </Select>
                <Button type="button" size="sm" variant="outline" onClick={() => void bulkDeleteProjects()}>
                  <Trash2 className="size-3.5 text-destructive" />
                  Delete
                </Button>
                <Button type="button" size="sm" variant="ghost" onClick={clearSelection}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}
          <div className="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                pinned={isPinned(project.id)}
                selected={selected.has(project.id)}
                onToggleSelect={() => toggleSelectProject(project.id)}
                onTogglePin={() => togglePin(project.id)}
                onEdit={() => setEditingProject(project)}
                onDelete={() => void deleteProject(project)}
                onDuplicate={() => void duplicateProject(project)}
                onStatusChange={(status) => void quickStatusChange(project, status)}
                onTechClick={(tech) => setSearch(tech)}
              />
            ))}
          </div>
        </>
      ) : (
        <ProjectTable
          projects={filteredProjects}
          onEdit={setEditingProject}
          onDelete={(project) => void deleteProject(project)}
        />
      )}

      <Modal
        title="Add project"
        description="Create a project with planning fields, links, stack, dates, and a default README checklist."
        open={addOpen}
        onOpenChange={setAddOpen}
      >
        <ProjectForm
          userId={userId}
          submitLabel="Create project"
          onSuccess={() => {
            setAddOpen(false);
            void loadProjects();
          }}
        />
      </Modal>

      <Modal
        title="Edit project"
        open={Boolean(editingProject)}
        onOpenChange={(open) => {
          if (!open) setEditingProject(null);
        }}
      >
        {editingProject ? (
          <ProjectForm
            userId={userId}
            initialProject={editingProject}
            submitLabel="Update project"
            onSuccess={() => {
              setEditingProject(null);
              void loadProjects();
            }}
          />
        ) : null}
      </Modal>
    </div>
  );
}

function ProjectCard({
  project,
  pinned,
  selected,
  onToggleSelect,
  onTogglePin,
  onEdit,
  onDelete,
  onDuplicate,
  onStatusChange,
  onTechClick,
}: {
  project: ProjectSummary;
  pinned: boolean;
  selected: boolean;
  onToggleSelect: () => void;
  onTogglePin: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onStatusChange: (status: Project["status"]) => void;
  onTechClick: (tech: string) => void;
}) {
  const todoPercent = calculatePercent(project.todoCompleted, project.todoTotal);

  return (
    <Card
      className={`hover-lift relative flex min-h-80 flex-col p-5 ${
        selected
          ? "border-primary ring-2 ring-primary/30"
          : pinned
          ? "border-primary/40 ring-1 ring-primary/20"
          : ""
      }`}
    >
      {pinned ? (
        <div className="pointer-events-none absolute -top-px right-6 flex items-center gap-1 rounded-b-md bg-primary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground shadow-sm">
          <Pin className="size-2.5" />
          Pinned
        </div>
      ) : null}
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <input
            type="checkbox"
            className="mt-1.5 size-4 shrink-0 cursor-pointer accent-primary"
            checked={selected}
            onChange={onToggleSelect}
            onClick={(e) => e.stopPropagation()}
            aria-label="Select project"
          />
          <div className="min-w-0">
            <Link
              href={`/projects/${project.id}`}
              className="line-clamp-2 text-lg font-semibold hover:text-primary"
            >
              {project.title}
            </Link>
            <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {project.description || "No description yet."}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onTogglePin}
            title={pinned ? "Unpin" : "Pin to top"}
            aria-pressed={pinned}
          >
            <Star
              className={`size-4 transition-all ${
                pinned ? "fill-amber-400 text-amber-400" : ""
              }`}
            />
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={onEdit} title="Edit">
            <Pencil className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon" onClick={onDuplicate} title="Duplicate">
            <Copy className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onDelete}
            title="Delete"
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Select
          className="h-7 w-auto py-0 text-xs"
          value={project.status}
          onChange={(event) => onStatusChange(event.target.value as Project["status"])}
        >
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>{formatLabel(s)}</option>
          ))}
        </Select>
        <Badge className={priorityClass[project.priority]}>{formatLabel(project.priority)}</Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {project.tech_stack?.slice(0, 5).map((tech) => (
          <button
            key={tech}
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onTechClick(tech);
            }}
            title={`Filter by ${tech}`}
            className="cursor-pointer transition hover:opacity-80"
          >
            <Badge tone="muted">{tech}</Badge>
          </button>
        ))}
        {(project.tech_stack?.length ?? 0) > 5 ? (
          <Badge tone="muted">+{(project.tech_stack?.length ?? 0) - 5}</Badge>
        ) : null}
      </div>

      <div className="mt-auto space-y-4 pt-5">
        <Progress value={project.progress} label="Project progress" />
        <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
          <div className="rounded-md bg-muted p-3">
            <p className="font-medium text-foreground">{project.todoCompleted}/{project.todoTotal}</p>
            <p>Todos done ({todoPercent}%)</p>
          </div>
          <div className="rounded-md bg-muted p-3">
            <p className="font-medium text-foreground">{project.contentCount}</p>
            <p>Content plans</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {project.github_url ? (
            <Link
              href={project.github_url}
              target="_blank"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <FolderGit2 className="size-4" />
              GitHub
            </Link>
          ) : null}
          <Link
            href={`/projects/${project.id}`}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <ExternalLink className="size-4" />
            Open
          </Link>
        </div>
      </div>
    </Card>
  );
}

function ProjectTable({
  projects,
  onEdit,
  onDelete,
}: {
  projects: ProjectSummary[];
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Project</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Priority</th>
              <th className="px-4 py-3 font-medium">Progress</th>
              <th className="px-4 py-3 font-medium">Todos</th>
              <th className="px-4 py-3 font-medium">Content</th>
              <th className="px-4 py-3 font-medium">Publish</th>
              <th className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id} className="border-b border-border last:border-0">
                <td className="px-4 py-4">
                  <Link href={`/projects/${project.id}`} className="font-medium hover:text-primary">
                    {project.title}
                  </Link>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {project.description || "No description"}
                  </p>
                </td>
                <td className="px-4 py-4">
                  <Badge className={statusClass[project.status]}>{formatLabel(project.status)}</Badge>
                </td>
                <td className="px-4 py-4">
                  <Badge className={priorityClass[project.priority]}>
                    {formatLabel(project.priority)}
                  </Badge>
                </td>
                <td className="px-4 py-4">
                  <div className="w-32">
                    <Progress value={project.progress} />
                  </div>
                </td>
                <td className="px-4 py-4">{project.todoCompleted}/{project.todoTotal}</td>
                <td className="px-4 py-4">{project.contentCount}</td>
                <td className="px-4 py-4">{formatDate(project.publish_date)}</td>
                <td className="px-4 py-4">
                  <div className="flex gap-1">
                    <Button type="button" variant="ghost" size="icon" onClick={() => onEdit(project)}>
                      <Pencil className="size-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon" onClick={() => onDelete(project)}>
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
