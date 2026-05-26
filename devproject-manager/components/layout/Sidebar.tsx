"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Clock, Code2, Keyboard, Star, X } from "lucide-react";
import { navItems } from "./nav-items";
import { usePinnedProjects } from "@/lib/hooks/usePinnedProjects";
import { useRecentProjects } from "@/lib/hooks/useRecentProjects";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Project } from "@/types/project";

type SidebarProps = {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
};

export function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const supabase = createClient();
  const { pinned } = usePinnedProjects();
  const { recent } = useRecentProjects();
  const [projectCount, setProjectCount] = useState<number | null>(null);
  const [pinnedProjects, setPinnedProjects] = useState<Pick<Project, "id" | "title">[]>([]);
  const [recentProjects, setRecentProjects] = useState<Pick<Project, "id" | "title">[]>([]);

  useEffect(() => {
    supabase
      .from("projects")
      .select("id", { count: "exact", head: true })
      .then(({ count }) => {
        if (count !== null) setProjectCount(count);
      });
  }, []);

  // Load pinned project titles whenever the pinned list changes
  useEffect(() => {
    if (pinned.length === 0) {
      setPinnedProjects([]);
      return;
    }
    supabase
      .from("projects")
      .select("id, title")
      .in("id", pinned)
      .then(({ data }) => {
        if (!data) return;
        // Preserve the order of the pinned array
        const ordered = pinned
          .map((id) => data.find((p) => p.id === id))
          .filter(Boolean) as Pick<Project, "id" | "title">[];
        setPinnedProjects(ordered);
      });
  }, [pinned]);

  // Load recent project titles, excluding pinned ones (they have their own widget)
  useEffect(() => {
    const recentMinusPinned = recent.filter((id) => !pinned.includes(id)).slice(0, 5);
    if (recentMinusPinned.length === 0) {
      setRecentProjects([]);
      return;
    }
    supabase
      .from("projects")
      .select("id, title")
      .in("id", recentMinusPinned)
      .then(({ data }) => {
        if (!data) return;
        const ordered = recentMinusPinned
          .map((id) => data.find((p) => p.id === id))
          .filter(Boolean) as Pick<Project, "id" | "title">[];
        setRecentProjects(ordered);
      });
  }, [recent, pinned]);

  // Close drawer on route change
  useEffect(() => {
    onMobileClose?.();
  }, [pathname]);

  // Lock body scroll when drawer open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="animate-fade-in fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 min-h-screen w-72 shrink-0 border-r border-border bg-card px-4 py-5 transition-transform duration-300 ease-out lg:static lg:bg-card/75 lg:backdrop-blur",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Mobile close button */}
        <button
          type="button"
          onClick={onMobileClose}
          className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground transition hover:bg-muted hover:text-foreground lg:hidden"
          aria-label="Close menu"
        >
          <X className="size-4" />
        </button>
      <Link href="/dashboard" className="group flex items-center gap-3 px-2">
        <div className="relative flex size-10 items-center justify-center rounded-md bg-gradient-to-br from-primary to-teal-400 text-primary-foreground shadow-sm transition-transform duration-200 group-hover:scale-105">
          <Code2 className="size-5" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-tight">DevProject</p>
          <p className="text-xs text-muted-foreground">Manager</p>
        </div>
      </Link>

      <nav className="mt-8 space-y-1">
        {navItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-secondary hover:text-foreground",
                active && "bg-secondary text-foreground",
              )}
            >
              {active && (
                <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary" />
              )}
              <Icon className="size-4 transition-transform duration-200 group-hover:scale-110" />
              <span className="flex-1">{item.label}</span>
              {item.href === "/projects" && projectCount !== null ? (
                <span className={cn(
                  "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold tabular-nums transition",
                  active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
                )}>
                  {projectCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

        {pinnedProjects.length > 0 ? (
          <div className="mt-6">
            <p className="mb-2 flex items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Star className="size-3 fill-amber-400 text-amber-400" />
              Pinned
            </p>
            <ul className="space-y-0.5">
              {pinnedProjects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground",
                      pathname === `/projects/${project.id}` && "bg-secondary text-foreground",
                    )}
                  >
                    <span className="inline-block size-1.5 shrink-0 rounded-full bg-amber-400" />
                    <span className="truncate">{project.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {recentProjects.length > 0 ? (
          <div className="mt-6">
            <p className="mb-2 flex items-center gap-1.5 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              <Clock className="size-3" />
              Recent
            </p>
            <ul className="space-y-0.5">
              {recentProjects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:bg-secondary hover:text-foreground",
                      pathname === `/projects/${project.id}` && "bg-secondary text-foreground",
                    )}
                  >
                    <span className="inline-block size-1.5 shrink-0 rounded-full bg-muted-foreground/40" />
                    <span className="truncate">{project.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="relative mt-8 overflow-hidden rounded-lg border border-border bg-gradient-to-br from-primary/5 via-background/60 to-accent/5 p-4">
          <div className="pointer-events-none absolute -right-6 -top-6 size-20 rounded-full bg-primary/10 blur-2xl" />
          <p className="relative text-sm font-medium">Build, publish, repeat.</p>
          <p className="relative mt-2 text-xs leading-5 text-muted-foreground">
            Keep project ideas, README tasks, content hooks, and launch progress in
            one workspace.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            // Dispatch a synthetic '?' keydown so the KeyboardShortcuts dialog opens
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "?" }));
          }}
          className="mt-4 flex w-full items-center gap-2 rounded-md px-3 py-2 text-xs text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <Keyboard className="size-3.5" />
          Keyboard shortcuts
          <kbd className="ml-auto rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px]">
            ?
          </kbd>
        </button>
      </aside>
    </>
  );
}
