"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { PROJECT_PRIORITIES, type Project } from "@/types/project";
import { formatLabel } from "@/lib/utils";

/**
 * Floating quick-add todo overlay. Opens via Ctrl+Shift+T (or Cmd+Shift+T)
 * from any page. Lets the user pick a project, enter a title, optional
 * priority + due date, and submit without context-switching.
 */
export function QuickAddTodo() {
  const supabase = createClient();
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<Pick<Project, "id" | "title">[]>([]);
  const [projectId, setProjectId] = useState<string>("");
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  // Global shortcut
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "t") {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Load projects + focus title when opened
  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => titleRef.current?.focus());

    supabase
      .from("projects")
      .select("id, title")
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (!data) return;
        setProjects(data);
        if (data.length > 0 && !projectId) setProjectId(data[0].id);
      });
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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !projectId) return;
    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be signed in to add a todo.");
      setSubmitting(false);
      return;
    }

    const { error } = await supabase.from("todos").insert({
      project_id: projectId,
      user_id: user.id,
      title: title.trim(),
      priority,
      due_date: dueDate || null,
    });

    if (error) {
      toast.error(error.message);
      setSubmitting(false);
      return;
    }

    await supabase.from("activity_logs").insert({
      project_id: projectId,
      user_id: user.id,
      action: `Added todo: ${title.trim()}`,
    });

    toast.success("Todo added.");
    setTitle("");
    setDueDate("");
    setPriority("medium");
    setSubmitting(false);
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-[15vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="animate-scale-in w-full max-w-lg overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Sparkles className="size-3.5" />
            </div>
            <h2 className="text-sm font-semibold">Quick add todo</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Project
            </label>
            <Select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={projects.length === 0}
            >
              {projects.length === 0 ? (
                <option value="">No projects yet — create one first</option>
              ) : (
                projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))
              )}
            </Select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Title
            </label>
            <Input
              ref={titleRef}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              required
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Priority
              </label>
              <Select
                value={priority}
                onChange={(e) => setPriority(e.target.value as typeof priority)}
              >
                {PROJECT_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {formatLabel(p)}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
                Due date
              </label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
              <div className="mt-1 flex gap-2 text-[11px]">
                <button
                  type="button"
                  onClick={() => setDueDate(new Date().toISOString().slice(0, 10))}
                  className="text-primary hover:underline"
                >
                  Today
                </button>
                <span className="text-muted-foreground">·</span>
                <button
                  type="button"
                  onClick={() =>
                    setDueDate(new Date(Date.now() + 86400000).toISOString().slice(0, 10))
                  }
                  className="text-primary hover:underline"
                >
                  Tomorrow
                </button>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitting || !title.trim() || !projectId}
          >
            <Plus className="size-4" />
            {submitting ? "Adding..." : "Add todo"}
          </Button>
        </form>

        <div className="border-t border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          Tip: Press <kbd className="rounded border border-border bg-background px-1 font-mono">Ctrl Shift T</kbd> from anywhere.
        </div>
      </div>
    </div>
  );
}
