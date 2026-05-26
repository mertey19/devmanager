import { z } from "zod";

export const readmeItemSchema = z.object({
  label: z.string().min(2, "Checklist item must be at least 2 characters."),
});

export type ReadmeItemFormValues = z.infer<typeof readmeItemSchema>;
