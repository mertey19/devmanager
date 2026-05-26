"use client";

import { useEffect, useMemo, useState } from "react";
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
import { BarChart3, CalendarDays, Code2, FolderKanban, Rocket } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { calculatePercent, formatLabel } from "@/lib/utils";
import {
  CONTENT_STATUSES,
  PROJECT_STATUSES,
  type ContentPlan,
  type Project,
  type ReadmeChecklistItem,
  type Todo,
} from "@/types/project";

const chartColors = ["#2dd4bf", "#38bdf8", "#fbbf24", "#a78bfa", "#34d399", "#94a3b8"];

export function AnalyticsClient() {
  const supabase = createClient();
  const [projects, setProjects] = useState<Project[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [readmeItems, setReadmeItems] = useState<ReadmeChecklistItem[]>([]);
  const [contentPlans, setContentPlans] = useState<ContentPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [projectResult, todoResult, readmeResult, contentResult] = await Promise.all([
        supabase.from("projects").select("*"),
        supabase.from("todos").select("*"),
        supabase.from("readme_checklist_items").select("*"),
        supabase.from("content_plans").select("*"),
      ]);

      if (projectResult.error) {
        toast.error(projectResult.error.message);
      } else {
        setProjects(projectResult.data);
      }
      if (!todoResult.error) setTodos(todoResult.data);
      if (!readmeResult.error) setReadmeItems(readmeResult.data);
      if (!contentResult.error) setContentPlans(contentResult.data);
      setLoading(false);
    }

    void load();
  }, []);

  const projectsByStatus = useMemo(
    () =>
      PROJECT_STATUSES.map((status) => ({
        name: formatLabel(status),
        value: projects.filter((project) => project.status === status).length,
      })).filter((item) => item.value > 0),
    [projects],
  );

  const contentByStatus = useMemo(
    () =>
      CONTENT_STATUSES.map((status) => ({
        name: formatLabel(status),
        value: contentPlans.filter((plan) => plan.status === status).length,
      })).filter((item) => item.value > 0),
    [contentPlans],
  );

  const techUsage = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((project) => {
      project.tech_stack?.forEach((tech) =>
        counts.set(tech, (counts.get(tech) || 0) + 1),
      );
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([name, value]) => ({ name, value }));
  }, [projects]);

  const readmeAverage = calculatePercent(
    readmeItems.filter((item) => item.completed).length,
    readmeItems.length,
  );
  const todoAverage = calculatePercent(
    todos.filter((todo) => todo.completed).length,
    todos.length,
  );

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Analytics</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Track your full project portfolio, content pipeline, README readiness, and technology patterns.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total projects" value={projects.length} icon={FolderKanban} />
        <MetricCard
          title="Published projects"
          value={projects.filter((project) => project.status === "published").length}
          icon={Rocket}
        />
        <MetricCard title="Total content plans" value={contentPlans.length} icon={CalendarDays} />
        <MetricCard
          title="README average"
          value={`${readmeAverage}%`}
          icon={BarChart3}
          description={`${todoAverage}% average todo completion`}
        />
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No analytics yet"
          description="Create projects and add todos, README checklist items, content plans, and library notes to build your analytics dashboard."
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Projects by status</CardTitle>
              <CardDescription>Portfolio distribution by project lifecycle.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={projectsByStatus} dataKey="value" nameKey="name" innerRadius={64} outerRadius={104}>
                      {projectsByStatus.map((entry, index) => (
                        <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Content plans by status</CardTitle>
              <CardDescription>Pipeline health for posts, reels, carousels, and shorts.</CardDescription>
            </CardHeader>
            <CardContent>
              {contentByStatus.length ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={contentByStatus}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={12} />
                      <YAxis stroke="var(--muted-foreground)" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--card)",
                          border: "1px solid var(--border)",
                          borderRadius: 8,
                        }}
                      />
                      <Bar dataKey="value" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  icon={CalendarDays}
                  title="No content plans"
                  description="Add content plans from project pages to see pipeline status."
                  className="min-h-72"
                />
              )}
            </CardContent>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Most used technologies</CardTitle>
              <CardDescription>Stack patterns across your software ideas and shipped projects.</CardDescription>
            </CardHeader>
            <CardContent>
              {techUsage.length ? (
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
                  {techUsage.map((tech) => (
                    <div key={tech.name} className="rounded-lg border border-border bg-background/60 p-4">
                      <div className="flex items-center gap-2">
                        <Code2 className="size-4 text-primary" />
                        <p className="truncate text-sm font-medium">{tech.name}</p>
                      </div>
                      <p className="mt-3 text-2xl font-semibold">{tech.value}</p>
                      <Badge tone="muted" className="mt-2">project usage</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Code2}
                  title="No tech stack data"
                  description="Add comma-separated tech stacks to projects to see usage patterns."
                  className="min-h-56"
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
