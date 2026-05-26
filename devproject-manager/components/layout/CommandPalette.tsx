"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  ArrowRight,
  BarChart3,
  CalendarDays,
  CornerDownLeft,
  FolderKanban,
  Home,
  LibraryBig,
  Plus,
  Search,
  Settings,
  X,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn, statusClass, formatLabel } from "@/lib/utils";
import type { Project } from "@/types/project";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type CommandItem = {
  id: string;
  type: "action" | "project";
  label: string;
  hint?: string;
  icon: React.ElementType;
  onSelect: () => void;
  meta?: string;
  status?: Project["status"];
};

const STATIC_ACTIONS: Omit<CommandItem, "onSelect">[] = [
  { id: "new-project", type: "action", label: "Create new project", hint: "Go to /projects/new", icon: Plus },
  { id: "go-dashboard", type: "action", label: "Open Dashboard", icon: Home },
  { id: "go-projects", type: "action", label: "Open Projects", icon: FolderKanban },
  { id: "go-calendar", type: "action", label: "Open Content Calendar", icon: CalendarDays },
  { id: "go-library", type: "action", label: "Open Library Notes", icon: LibraryBig },
  { id: "go-activity", type: "action", label: "Open Activity", icon: Activity },
  { id: "go-analytics", type: "action", label: "Open Analytics", icon: BarChart3 },
  { id: "go-settings", type: "action", label: "Open Settings", icon: Settings },
];

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter();
  const supabase = createClient();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load projects when palette opens
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40)
      .then(({ data }) => {
        if (data) setProjects(data);
        setLoading(false);
      });
  }, [open]);

  // Focus input when opened, reset state when closed
  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery("");
      setSelected(0);
    }
  }, [open]);

  // Lock body scroll
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const items: CommandItem[] = useMemo(() => {
    const navigate = (href: string) => () => {
      router.push(href);
      onOpenChange(false);
    };

    const actions: CommandItem[] = STATIC_ACTIONS.map((a) => {
      const map: Record<string, string> = {
        "new-project": "/projects/new",
        "go-dashboard": "/dashboard",
        "go-projects": "/projects",
        "go-calendar": "/content-calendar",
        "go-library": "/library-notes",
        "go-activity": "/activity",
        "go-analytics": "/analytics",
        "go-settings": "/settings",
      };
      return { ...a, onSelect: navigate(map[a.id]) };
    });

    const projectItems: CommandItem[] = projects.map((project) => ({
      id: `project-${project.id}`,
      type: "project" as const,
      label: project.title,
      hint: project.description ?? undefined,
      icon: FolderKanban,
      status: project.status,
      meta: project.category ?? undefined,
      onSelect: () => {
        router.push(`/projects/${project.id}`);
        onOpenChange(false);
      },
    }));

    const q = query.trim().toLowerCase();
    if (!q) return [...actions, ...projectItems];

    const filterFn = (item: CommandItem) =>
      item.label.toLowerCase().includes(q) ||
      item.hint?.toLowerCase().includes(q) ||
      item.meta?.toLowerCase().includes(q);

    return [...actions.filter(filterFn), ...projectItems.filter(filterFn)];
  }, [projects, query, router, onOpenChange]);

  // Reset selection when items change
  useEffect(() => {
    setSelected(0);
  }, [query, projects.length]);

  // Keyboard nav
  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, items.length - 1));
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        items[selected]?.onSelect();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, items, selected, onOpenChange]);

  if (!open) return null;

  // Group items for display
  const actions = items.filter((item) => item.type === "action");
  const projectItems = items.filter((item) => item.type === "project");

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-[10vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        className="animate-scale-in w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          <Search className="size-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects or run a command..."
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {loading ? (
            <div className="space-y-2 p-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="px-3 py-8 text-center text-sm text-muted-foreground">
              No matches for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <>
              {actions.length > 0 && (
                <CommandGroup
                  label="Actions"
                  items={actions}
                  startIndex={0}
                  selectedIndex={selected}
                  onSelect={setSelected}
                />
              )}
              {projectItems.length > 0 && (
                <CommandGroup
                  label="Projects"
                  items={projectItems}
                  startIndex={actions.length}
                  selectedIndex={selected}
                  onSelect={setSelected}
                />
              )}
            </>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            <span>Navigate</span>
            <Kbd>
              <CornerDownLeft className="size-3" />
            </Kbd>
            <span>Open</span>
            <Kbd>Esc</Kbd>
            <span>Close</span>
          </div>
          <div className="hidden items-center gap-1 sm:flex">
            <span>{items.length} result{items.length === 1 ? "" : "s"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded border border-border bg-background px-1 font-mono text-[10px]">
      {children}
    </kbd>
  );
}

function CommandGroup({
  label,
  items,
  startIndex,
  selectedIndex,
  onSelect,
}: {
  label: string;
  items: CommandItem[];
  startIndex: number;
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="mb-1">
      <p className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <ul className="space-y-0.5">
        {items.map((item, i) => {
          const Icon = item.icon;
          const idx = startIndex + i;
          const active = selectedIndex === idx;
          return (
            <li key={item.id}>
              <button
                type="button"
                onMouseEnter={() => onSelect(idx)}
                onClick={() => item.onSelect()}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition",
                  active ? "bg-secondary text-foreground" : "text-muted-foreground hover:bg-muted",
                )}
              >
                <Icon className={cn("size-4 shrink-0", active && "text-primary")} />
                <span className="min-w-0 flex-1 truncate text-foreground">{item.label}</span>
                {item.status ? (
                  <span
                    className={cn(
                      "inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-medium",
                      statusClass[item.status],
                    )}
                  >
                    {formatLabel(item.status)}
                  </span>
                ) : null}
                {active ? <ArrowRight className="size-3.5 text-primary" /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
