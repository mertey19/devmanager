"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { logActivity } from "@/lib/activity";
import { createClient } from "@/lib/supabase/client";
import {
  projectSchema,
  type ProjectFormValues,
} from "@/lib/validations/project.schema";
import {
  clampProgress,
  formatLabel,
  joinStack,
  parseStackInput,
  slugify,
} from "@/lib/utils";
import type { TablesInsert, TablesUpdate } from "@/types/database";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  README_DEFAULT_ITEMS,
  type Project,
} from "@/types/project";

type ProjectFormProps = {
  userId: string;
  initialProject?: Project;
  onSuccess?: (project: Project) => void;
  submitLabel?: string;
  navigateToProjectOnCreate?: boolean;
};

export function ProjectForm({
  userId,
  initialProject,
  onSuccess,
  submitLabel,
  navigateToProjectOnCreate = false,
}: ProjectFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: initialProject?.title ?? "",
      description: initialProject?.description ?? "",
      problem: initialProject?.problem ?? "",
      solution: initialProject?.solution ?? "",
      category: initialProject?.category ?? "",
      status: initialProject?.status ?? "idea",
      priority: initialProject?.priority ?? "medium",
      tech_stack: joinStack(initialProject?.tech_stack),
      github_url: initialProject?.github_url ?? "",
      live_demo_url: initialProject?.live_demo_url ?? "",
      start_date: initialProject?.start_date ?? "",
      publish_date: initialProject?.publish_date ?? "",
      progress: initialProject?.progress ?? 0,
    },
  });
  const progress = clampProgress(Number(watch("progress") || 0));

  async function onSubmit(values: ProjectFormValues) {
    const payload = {
      title: values.title,
      slug: initialProject?.slug || `${slugify(values.title)}-${Date.now().toString(36)}`,
      description: values.description || null,
      problem: values.problem || null,
      solution: values.solution || null,
      category: values.category || null,
      status: values.status,
      priority: values.priority,
      github_url: values.github_url || null,
      live_demo_url: values.live_demo_url || null,
      tech_stack: parseStackInput(values.tech_stack || ""),
      start_date: values.start_date || null,
      publish_date: values.publish_date || null,
      progress: clampProgress(values.progress),
    };

    if (initialProject) {
      const updatePayload: TablesUpdate<"projects"> = payload;
      const { data, error } = await supabase
        .from("projects")
        .update(updatePayload)
        .eq("id", initialProject.id)
        .select()
        .single();

      if (error) {
        toast.error(error.message);
        return;
      }

      await logActivity(supabase, {
        projectId: initialProject.id,
        userId,
        action: `Updated ${values.title}`,
      });
      toast.success("Project updated.");
      onSuccess?.(data);
      return;
    }

    const insertPayload: TablesInsert<"projects"> = {
      ...payload,
      user_id: userId,
    };
    const { data, error } = await supabase
      .from("projects")
      .insert(insertPayload)
      .select()
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }

    await supabase.from("readme_checklist_items").insert(
      README_DEFAULT_ITEMS.map((label) => ({
        project_id: data.id,
        user_id: userId,
        label,
      })),
    );
    await logActivity(supabase, {
      projectId: data.id,
      userId,
      action: `Created ${values.title}`,
    });
    toast.success("Project created with a README checklist.");
    onSuccess?.(data);
    if (navigateToProjectOnCreate) {
      router.push(`/projects/${data.id}`);
      router.refresh();
    }
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Project title" error={errors.title?.message}>
          <Input placeholder="Portfolio CMS" {...register("title")} />
        </Field>
        <Field label="Category" error={errors.category?.message}>
          <Input placeholder="SaaS, AI tool, portfolio..." {...register("category")} />
        </Field>
      </div>

      <Field
        label="Description"
        hint="Markdown supported: **bold**, *italic*, `code`, [link](url)."
        error={errors.description?.message}
      >
        <Textarea
          rows={3}
          placeholder="A short product-style summary of the project."
          {...register("description")}
        />
      </Field>

      <div className="grid gap-4 md:grid-cols-2">
        <Field
          label="Problem"
          hint="Markdown supported"
          error={errors.problem?.message}
        >
          <Textarea rows={4} placeholder="What pain does it solve?" {...register("problem")} />
        </Field>
        <Field
          label="Solution"
          hint="Markdown supported"
          error={errors.solution?.message}
        >
          <Textarea rows={4} placeholder="How does your project solve it?" {...register("solution")} />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Status" error={errors.status?.message}>
          <Select {...register("status")}>
            {PROJECT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {formatLabel(status)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Priority" error={errors.priority?.message}>
          <Select {...register("priority")}>
            {PROJECT_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {formatLabel(priority)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={`Progress (${progress}%)`} error={errors.progress?.message}>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              className="h-2 w-full cursor-pointer accent-primary"
              {...register("progress", { valueAsNumber: true })}
            />
            <span className="w-10 shrink-0 text-right text-sm font-medium">{progress}%</span>
          </div>
        </Field>
      </div>

      <Field
        label="Tech stack"
        hint="Separate technologies with commas."
        error={errors.tech_stack?.message}
      >
        <Input placeholder="Next.js, Supabase, Tailwind CSS" {...register("tech_stack")} />
      </Field>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="GitHub URL" error={errors.github_url?.message}>
          <Input placeholder="https://github.com/you/repo" {...register("github_url")} />
        </Field>
        <Field label="Live demo URL" error={errors.live_demo_url?.message}>
          <Input placeholder="https://project.vercel.app" {...register("live_demo_url")} />
        </Field>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Start date" error={errors.start_date?.message}>
          <Input type="date" {...register("start_date")} />
        </Field>
        <Field label="Target publish date" error={errors.publish_date?.message}>
          <Input type="date" {...register("publish_date")} />
        </Field>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={isSubmitting}>
          <Save className="size-4" />
          {isSubmitting ? "Saving..." : submitLabel || "Save project"}
        </Button>
      </div>
    </form>
  );
}
