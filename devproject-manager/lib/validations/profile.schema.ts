import { z } from "zod";
import { CONTENT_PLATFORMS, PROJECT_STATUSES } from "@/types/project";

export const profileSchema = z.object({
  full_name: z.string().max(120, "Full name is too long.").optional(),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9_]*$/, "Use only letters, numbers, and underscores.")
    .max(40, "Username is too long.")
    .optional(),
  default_content_platform: z.enum(CONTENT_PLATFORMS),
  default_project_status: z.enum(PROJECT_STATUSES),
  theme_preference: z.enum(["dark", "light", "system"]),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
