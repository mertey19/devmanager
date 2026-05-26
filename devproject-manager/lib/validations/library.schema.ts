import { z } from "zod";

export const libraryNoteSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  what_is_it: z.string().max(1000, "This section is too long.").optional(),
  what_does_it_do: z.string().max(1000, "This section is too long.").optional(),
  why_used: z.string().max(1000, "This section is too long.").optional(),
  advantages: z.string().max(1000, "This section is too long.").optional(),
  project_role: z.string().max(1000, "This section is too long.").optional(),
  result: z.string().max(1000, "This section is too long.").optional(),
});

export type LibraryNoteFormValues = z.infer<typeof libraryNoteSchema>;
