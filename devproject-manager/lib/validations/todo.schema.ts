import { z } from "zod";
import { PROJECT_PRIORITIES } from "@/types/project";

export const todoSchema = z.object({
  title: z.string().min(2, "Todo title must be at least 2 characters."),
  description: z.string().max(500, "Description is too long.").optional(),
  priority: z.enum(PROJECT_PRIORITIES),
  due_date: z.string().optional(),
});

export type TodoFormValues = z.infer<typeof todoSchema>;
