"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarDays, List, LayoutGrid, Rocket } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/select";
import { PageSkeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/client";
import {
  contentStatusClass,
  formatDate,
  formatLabel,
  platformClass,
} from "@/lib/utils";
import {
  CONTENT_PLATFORMS,
  CONTENT_STATUSES,
  type ContentPlan,
  type Project,
} from "@/types/project";

type ViewMode = "list" | "calendar";

export function ContentCalendarClient() {
  const supabase = createClient();
  const [plans, setPlans] = useState<ContentPlan[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState("all");
  const [status, setStatus] = useState("all");
  const [view, setView] = useState<ViewMode>("calendar");

  async function load() {
    setLoading(true);
    const [planResult, projectResult] = await Promise.all([
      supabase.from("content_plans").select("*").order("publish_date", { ascending: true }),
      supabase.from("projects").select("*"),
    ]);
    if (planResult.error) {
      toast.error(planResult.error.message);
    } else {
      setPlans(planResult.data);
    }
    if (!projectResult.error) setProjects(projectResult.data);
    setLoading(false);
  }

  useEffect(() => {
    void load();
  }, []);

  const projectMap = useMemo(
    () => new Map(projects.map((project) => [project.id, project])),
    [projects],
  );

  const filteredPlans = useMemo(
    () =>
      plans.filter((plan) => {
        const matchesPlatform = platform === "all" || plan.platform === platform;
        const matchesStatus = status === "all" || plan.status === status;
        return matchesPlatform && matchesStatus;
      }),
    [plans, platform, status],
  );

  const groupedByDate = useMemo(() => {
    const groups = new Map<string, ContentPlan[]>();
    filteredPlans.forEach((plan) => {
      const key = plan.publish_date || "Unscheduled";
      groups.set(key, [...(groups.get(key) || []), plan]);
    });
    return Array.from(groups.entries());
  }, [filteredPlans]);

  const today = new Date().toISOString().slice(0, 10);
  const inSevenDays = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const dueThisWeek = plans.filter(
    (plan) =>
      plan.publish_date &&
      plan.publish_date >= today &&
      plan.publish_date <= inSevenDays &&
      plan.status !== "published",
  );
  const overdueUnpublished = plans.filter(
    (plan) =>
      plan.publish_date &&
      plan.publish_date < today &&
      plan.status !== "published",
  );

  async function updateStatus(plan: ContentPlan, nextStatus: ContentPlan["status"]) {
    const { error } = await supabase
      .from("content_plans")
      .update({ status: nextStatus })
      .eq("id", plan.id);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Content status updated.");
    await load();
  }

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal">Content Calendar</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            See launch content across all projects, platforms, statuses, and publish dates.
          </p>
        </div>
        <div className="flex rounded-md border border-border p-1">
          <Button
            type="button"
            variant={view === "calendar" ? "secondary" : "ghost"}
            size="icon"
            title="Calendar view"
            aria-label="Calendar view"
            onClick={() => setView("calendar")}
          >
            <LayoutGrid className="size-4" />
          </Button>
          <Button
            type="button"
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            title="List view"
            aria-label="List view"
            onClick={() => setView("list")}
          >
            <List className="size-4" />
          </Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Select value={platform} onChange={(event) => setPlatform(event.target.value)}>
            <option value="all">All platforms</option>
            {CONTENT_PLATFORMS.map((item) => (
              <option key={item} value={item}>
                {formatLabel(item)}
              </option>
            ))}
          </Select>
          <Select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">All statuses</option>
            {CONTENT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {formatLabel(item)}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {(dueThisWeek.length > 0 || overdueUnpublished.length > 0) && (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-rose-500/30 bg-rose-500/5 p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-rose-300" />
              <p className="text-sm font-medium text-rose-200">Overdue (unpublished)</p>
            </div>
            <p className="mt-2 text-3xl font-semibold">{overdueUnpublished.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">Plans past their publish date and not shipped.</p>
          </Card>
          <Card className="border-amber-500/30 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="size-4 text-amber-200" />
              <p className="text-sm font-medium text-amber-100">Due this week</p>
            </div>
            <p className="mt-2 text-3xl font-semibold">{dueThisWeek.length}</p>
            <p className="mt-1 text-xs text-muted-foreground">Drop today or within 7 days.</p>
          </Card>
          <Card className="border-emerald-500/30 bg-emerald-500/5 p-4">
            <div className="flex items-center gap-2">
              <Rocket className="size-4 text-emerald-300" />
              <p className="text-sm font-medium text-emerald-200">Published</p>
            </div>
            <p className="mt-2 text-3xl font-semibold">
              {plans.filter((plan) => plan.status === "published").length}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">Total content shipped.</p>
          </Card>
        </div>
      )}

      {filteredPlans.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="No content plans found"
          description="Create content plans inside project detail pages to fill your launch calendar."
        />
      ) : view === "calendar" ? (
        <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {groupedByDate.map(([date, datePlans]) => (
            <Card key={date}>
              <CardHeader>
                <CardTitle>{date === "Unscheduled" ? date : formatDate(date)}</CardTitle>
                <CardDescription>{datePlans.length} planned item(s)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {datePlans.map((plan) => (
                  <ContentPlanRow
                    key={plan.id}
                    plan={plan}
                    project={projectMap.get(plan.project_id)}
                    onStatusChange={updateStatus}
                  />
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="space-y-3 p-5">
            {filteredPlans.map((plan) => (
              <ContentPlanRow
                key={plan.id}
                plan={plan}
                project={projectMap.get(plan.project_id)}
                onStatusChange={updateStatus}
              />
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function ContentPlanRow({
  plan,
  project,
  onStatusChange,
}: {
  plan: ContentPlan;
  project?: Project;
  onStatusChange: (
    plan: ContentPlan,
    status: ContentPlan["status"],
  ) => Promise<void>;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/60 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge className={platformClass[plan.platform]}>{formatLabel(plan.platform)}</Badge>
        <Badge className={contentStatusClass[plan.status]}>{formatLabel(plan.status)}</Badge>
        <Badge tone="muted">{formatLabel(plan.content_type)}</Badge>
      </div>
      <p className="mt-3 text-sm font-medium">{plan.hook || "No hook yet"}</p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {project ? (
          <Link
            className="text-xs text-muted-foreground hover:text-foreground"
            href={`/projects/${project.id}`}
          >
            {project.title}
          </Link>
        ) : (
          <span className="text-xs text-muted-foreground">Project</span>
        )}
        <Select
          className="w-full sm:w-40"
          value={plan.status}
          onChange={(event) =>
            void onStatusChange(plan, event.target.value as ContentPlan["status"])
          }
        >
          {CONTENT_STATUSES.map((item) => (
            <option key={item} value={item}>
              {formatLabel(item)}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
