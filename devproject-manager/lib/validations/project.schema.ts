import { z } from "zod";
import { PROJECT_PRIORITIES, PROJECT_STATUSES } from "@/types/project";

export const projectSchema = z.object({
  title: z.string().min(2, "Project title must be at least 2 characters."),
  description: z.string().max(500, "Keep the description under 500 characters.").optional(),
  problem: z.string().max(1000, "Problem statement is too long.").optional(),
  solution: z.string().max(1000, "Solution summary is too long.").optional(),
  category: z.string().max(80, "Category is too long.").optional(),
  status: z.enum(PROJECT_STATUSES),
  priority: z.enum(PROJECT_PRIORITIES),
  tech_stack: z.string().optional(),
  github_url: z
    .string()
    .url("Enter a valid GitHub URL.")
    .or(z.literal(""))
    .optional(),
  live_demo_url: z
    .string()
    .url("Enter a valid live demo URL.")
    .or(z.literal(""))
    .optional(),
  start_date: z.string().optional(),
  publish_date: z.string().optional(),
  progress: z
    .number()
    .min(0, "Progress cannot be below 0.")
    .max(100, "Progress cannot be above 100."),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;
