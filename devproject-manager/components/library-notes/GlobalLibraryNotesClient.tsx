"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LibraryBig, Search } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PageSkeleton } from "@/components/ui/skeleton";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { LibraryNote, Project } from "@/types/project";

export function GlobalLibraryNotesClient() {
  const supabase = createClient();
  const [notes, setNotes] = useState<LibraryNote[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [notesResult, projectsResult] = await Promise.all([
        supabase.from("library_notes").select("*").order("created_at", { ascending: false }),
        supabase.from("projects").select("*"),
      ]);
      if (notesResult.error) {
        toast.error(notesResult.error.message);
      } else {
        setNotes(notesResult.data);
      }
      if (!projectsResult.error) setProjects(projectsResult.data);
      setLoading(false);
    }

    void load();
  }, []);

  const projectMap = useMemo(
    () => new Map(projects.map((project) => [project.id, project])),
    [projects],
  );

  const filteredNotes = notes.filter((note) => {
    const query = search.toLowerCase();
    return (
      note.name.toLowerCase().includes(query) ||
      note.what_is_it?.toLowerCase().includes(query) ||
      note.what_does_it_do?.toLowerCase().includes(query) ||
      note.why_used?.toLowerCase().includes(query)
    );
  });

  if (loading) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Library Notes</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Reuse educational notes for “What is this library?” carousel and short-form posts.
        </p>
      </div>

      <Card className="p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search libraries, tools, why-used notes..."
          />
        </div>
      </Card>

      {filteredNotes.length === 0 ? (
        <EmptyState
          icon={LibraryBig}
          title="No library notes yet"
          description="Add notes from a project detail page to create educational carousel material."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note) => {
            const project = projectMap.get(note.project_id);
            return (
              <Card key={note.id} className="overflow-hidden">
                <CardContent className="space-y-4 p-5">
                  <div>
                    <h2 className="text-lg font-semibold">{note.name}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Added {formatDate(note.created_at)}
                    </p>
                  </div>
                  <p className="line-clamp-4 text-sm leading-6 text-muted-foreground">
                    {note.what_is_it || note.what_does_it_do || "No summary yet."}
                  </p>
                  <div className="space-y-2">
                    {note.why_used ? (
                      <Badge tone="muted">Why used: {note.why_used.slice(0, 48)}</Badge>
                    ) : null}
                    {project ? (
                      <Link
                        href={`/projects/${project.id}`}
                        className="block text-sm font-medium text-primary hover:underline"
                      >
                        {project.title}
                      </Link>
                    ) : null}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
