"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Activity, CheckCircle2, Filter, Search } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PageSkeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { ActivityLog, Project } from "@/types/project";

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

function groupByDate(logs: ActivityLog[]) {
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

export function ActivityClient() {
  const supabase = createClient();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("all");

  useEffect(() => {
    async function load() {
      const [activityResult, projectResult] = await Promise.all([
        supabase
          .from("activity_logs")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase.from("projects").select("*"),
      ]);
      if (activityResult.error) {
        toast.error(activityResult.error.message);
      } else {
        setLogs(activityResult.data);
      }
      if (!projectResult.error) setProjects(projectResult.data);
      setLoading(false);
    }
    void load();
  }, []);

  const projectMap = useMemo(
    () => new Map(projects.map((project) => [project.id, project.title])),
    [projects],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (projectFilter !== "all" && log.project_id !== projectFilter) return false;
      if (!query) return true;
      const title = projectMap.get(log.project_id)?.toLowerCase() ?? "";
      return (
        log.action.toLowerCase().includes(query) || title.includes(query)
      );
    });
  }, [logs, projectFilter, projectMap, search]);

  const grouped = useMemo(() => groupByDate(filtered), [filtered]);

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Activity</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          A complete timeline of every project, todo, README, content, and library change.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-[1.5fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Search actions or project titles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
          >
            <option value="all">All projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Filter className="size-3.5" />
        Showing {filtered.length} of {logs.length} entries
        {logs.length >= 200 ? " (most recent 200)" : ""}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No activity found"
          description={
            logs.length === 0
              ? "Create or update project items and your timeline will start filling up."
              : "No entries match your filters. Try clearing them."
          }
        />
      ) : (
        <div className="space-y-6">
          {grouped.map(({ label, items }) => (
            <div key={label}>
              <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {label} <span className="ml-1 text-muted-foreground/60">({items.length})</span>
              </p>
              <Card>
                <CardContent className="space-y-2 p-3">
                  {items.map((log) => (
                    <div
                      key={log.id}
                      className="flex items-start gap-3 rounded-md p-2 transition hover:bg-muted/50"
                    >
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                        <Activity className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{log.action}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {projectMap.has(log.project_id) ? (
                            <Link
                              href={`/projects/${log.project_id}`}
                              className="hover:text-foreground hover:underline"
                            >
                              {projectMap.get(log.project_id)}
                            </Link>
                          ) : (
                            "Project"
                          )}
                          {" · "}
                          <span title={formatDate(log.created_at)}>
                            {formatRelative(log.created_at)}
                          </span>
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
