"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Circle,
  FolderKanban,
  ListTodo,
  Plus,
  Rocket,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ChartTooltip } from "@/components/ui/chart-tooltip";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { MetricCard } from "@/components/ui/metric-card";
import { PageSkeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/client";
import {
  calculatePercent,
  contentStatusClass,
  formatDate,
  formatLabel,
  platformClass,
  statusClass,
} from "@/lib/utils";
import type {
  ActivityLog,
  ContentPlan,
  Project,
  ReadmeChecklistItem,
  Todo,
} from "@/types/project";

const chartColors = ["#2dd4bf", "#38bdf8", "#fbbf24", "#a78bfa", "#34d399", "#94a3b8"];

function formatRelative(timestamp: string) {
  try {
    const then = new Date(timestamp).getTime();
    const now = Date.now();
    const diff = now - then;
    const seconds = Math.floor(diff / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return formatDate(timestamp);
  } catch {
    return formatDate(timestamp);
  }
}

function groupActivityByDate(logs: ActivityLog[]) {
  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

  const groups = new Map<string, ActivityLog[]>();
  for (const log of logs) {
    const date = log.created_at.slice(0, 10);
    let label: string;
    if (date === today) label = "Today";
    else if (date === yesterday) label = "Yesterday";
    else label = formatDate(log.created_at);
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label)!.push(log);
  }
  return Array.from(groups.entries()).map(([label, items]) => ({ label, items }));
}

export function DashboardClient() {
  const supabase = createClient();
  const [projects, setProjects] = useState<Project[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [readmeItems, setReadmeItems] = useState<ReadmeChecklistItem[]>([]);
  const [contentPlans, setContentPlans] = useState<ContentPlan[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [projectResult, todoResult, readmeResult, contentResult, activityResult] =
        await Promise.all([
          supabase.from("projects").select("*").order("created_at", { ascending: false }),
          supabase.from("todos").select("*"),
          supabase.from("readme_checklist_items").select("*"),
          supabase.from("content_plans").select("*").order("publish_date", { ascending: true }),
          supabase
            .from("activity_logs")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(8),
        ]);

      if (projectResult.error) {
        toast.error(projectResult.error.message);
      } else {
        setProjects(projectResult.data);
      }
      if (!todoResult.error) setTodos(todoResult.data);
      if (!readmeResult.error) setReadmeItems(readmeResult.data);
      if (!contentResult.error) setContentPlans(contentResult.data);
      if (!activityResult.error) setActivityLogs(activityResult.data);
      setLoading(false);
    }

    void load();
  }, []);

  const projectMap = useMemo(
    () => new Map(projects.map((project) => [project.id, project.title])),
    [projects],
  );

  const statusData = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((project) =>
      counts.set(project.status, (counts.get(project.status) || 0) + 1),
    );
    return Array.from(counts.entries()).map(([name, value]) => ({
      name: formatLabel(name),
      value,
    }));
  }, [projects]);

  const progressData = useMemo(
    () =>
      projects.slice(0, 8).map((project) => ({
        name: project.title.length > 16 ? `${project.title.slice(0, 16)}...` : project.title,
        progress: project.progress,
      })),
    [projects],
  );

  const publishedCount = projects.filter((project) => project.status === "published").length;
  const averageProgress = projects.length
    ? Math.round(projects.reduce((sum, project) => sum + project.progress, 0) / projects.length)
    : 0;
  const todoCompletion = calculatePercent(
    todos.filter((todo) => todo.completed).length,
    todos.length,
  );
  const readmeAverage = calculatePercent(
    readmeItems.filter((item) => item.completed).length,
    readmeItems.length,
  );
  const upcomingContent = contentPlans
    .filter((plan) => plan.publish_date && plan.status !== "published")
    .slice(0, 5);

  const today = new Date().toISOString().slice(0, 10);
  const activeTodos = todos.filter((todo) => !todo.completed);
  const overdueTodos = activeTodos
    .filter((todo) => todo.due_date && todo.due_date < today)
    .slice(0, 5);
  const todayTodos = activeTodos
    .filter((todo) => todo.due_date === today)
    .slice(0, 5);

  async function toggleTodo(todoId: string, completed: boolean) {
    const { error } = await supabase
      .from("todos")
      .update({ completed: !completed })
      .eq("id", todoId);
    if (error) {
      toast.error(error.message);
      return;
    }
    setTodos((prev) =>
      prev.map((todo) =>
        todo.id === todoId ? { ...todo, completed: !completed } : todo,
      ),
    );
  }

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Dashboard</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            One place for development progress, README readiness, GitHub links, and launch content.
          </p>
        </div>
        <Link href="/projects/new" className={buttonVariants()}>
          <Plus className="size-4" />
          Quick add project
        </Link>
      </div>

      <div className="stagger grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total projects" value={projects.length} icon={FolderKanban} />
        <MetricCard title="Published" value={publishedCount} icon={Rocket} />
        <MetricCard title="Average progress" value={`${averageProgress}%`} icon={TrendingUp} />
        <MetricCard
          title="Upcoming posts"
          value={upcomingContent.length}
          icon={CalendarClock}
          description={`${todoCompletion}% todos · ${readmeAverage}% README ready`}
        />
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects yet"
          description="Create your first project to unlock todos, README checklist, content planning, library notes, analytics, and export."
          action={
            <Link href="/projects/new" className={buttonVariants()}>
              <Plus className="size-4" />
              Add project
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-[0.9fr_1.1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Projects by status</CardTitle>
              <CardDescription>Status distribution across active ideas and shipped builds.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={96}>
                      {statusData.map((entry, index) => (
                        <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-2">
                {projects.slice(0, 6).map((project) => (
                  <Badge key={project.id} className={statusClass[project.status]}>
                    {project.title}: {formatLabel(project.status)}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Project progress</CardTitle>
              <CardDescription>Newest projects with their current progress score.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={progressData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
                    <Bar dataKey="progress" radius={[6, 6, 0, 0]} fill="#2dd4bf" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {(overdueTodos.length > 0 || todayTodos.length > 0) && (
        <div className="grid gap-4 xl:grid-cols-2">
          {overdueTodos.length > 0 ? (
            <Card className="border-rose-500/30 bg-rose-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-rose-200">
                  <AlertTriangle className="size-4" />
                  Overdue todos ({activeTodos.filter((todo) => todo.due_date && todo.due_date < today).length})
                </CardTitle>
                <CardDescription>Past their due date — clear them or reschedule.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {overdueTodos.map((todo) => (
                  <button
                    key={todo.id}
                    type="button"
                    onClick={() => void toggleTodo(todo.id, todo.completed)}
                    className="flex w-full items-center gap-3 rounded-md border border-rose-500/20 bg-background/40 p-3 text-left transition hover:border-rose-500/40"
                  >
                    <Circle className="size-4 shrink-0 text-rose-400" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{todo.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {projectMap.get(todo.project_id) || "Project"} · due {formatDate(todo.due_date)}
                      </p>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {todayTodos.length > 0 ? (
            <Card className="border-amber-500/30 bg-amber-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-100">
                  <ListTodo className="size-4" />
                  Due today ({activeTodos.filter((todo) => todo.due_date === today).length})
                </CardTitle>
                <CardDescription>Tasks scheduled for today across all projects.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {todayTodos.map((todo) => (
                  <button
                    key={todo.id}
                    type="button"
                    onClick={() => void toggleTodo(todo.id, todo.completed)}
                    className="flex w-full items-center gap-3 rounded-md border border-amber-500/20 bg-background/40 p-3 text-left transition hover:border-amber-500/40"
                  >
                    <Circle className="size-4 shrink-0 text-amber-300" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{todo.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {projectMap.get(todo.project_id) || "Project"}
                      </p>
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          ) : null}
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming content posts</CardTitle>
            <CardDescription>Drafts that still need recording, editing, or publishing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingContent.length ? (
              upcomingContent.map((plan) => (
                <div
                  key={plan.id}
                  className="rounded-lg border border-border bg-background/60 p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className={platformClass[plan.platform]}>{formatLabel(plan.platform)}</Badge>
                    <Badge className={contentStatusClass[plan.status]}>{formatLabel(plan.status)}</Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(plan.publish_date)}</span>
                  </div>
                  <p className="mt-3 text-sm font-medium">
                    {plan.hook || "No hook added yet"}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {projectMap.get(plan.project_id) || "Project"}
                  </p>
                </div>
              ))
            ) : (
              <EmptyState
                icon={CalendarClock}
                title="No upcoming posts"
                description="Add content plans inside a project to build a project launch calendar."
                className="min-h-52"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest project, checklist, todo, and content changes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {activityLogs.length ? (
              groupActivityByDate(activityLogs).map(({ label, items }) => (
                <div key={label}>
                  <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {label}
                  </p>
                  <div className="space-y-2">
                    {items.map((log) => (
                      <div
                        key={log.id}
                        className="flex items-start gap-3 rounded-lg border border-border bg-background/60 p-4"
                      >
                        <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                          <Activity className="size-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">{log.action}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {projectMap.get(log.project_id) || "Project"} · {formatRelative(log.created_at)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon={CheckCircle2}
                title="No activity yet"
                description="Create or update project items and your timeline will appear here."
                className="min-h-52"
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
