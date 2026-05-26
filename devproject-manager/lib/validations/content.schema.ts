import { z } from "zod";
import {
  CONTENT_PLATFORMS,
  CONTENT_STATUSES,
  CONTENT_TYPES,
} from "@/types/project";

export const contentPlanSchema = z.object({
  platform: z.enum(CONTENT_PLATFORMS),
  content_type: z.enum(CONTENT_TYPES),
  hook: z.string().max(240, "Hook should be short enough for social.").optional(),
  caption: z.string().max(2200, "Caption is too long.").optional(),
  hashtags: z.string().max(500, "Hashtags are too long.").optional(),
  script: z.string().max(5000, "Script is too long.").optional(),
  status: z.enum(CONTENT_STATUSES),
  publish_date: z.string().optional(),
});

export type ContentPlanFormValues = z.infer<typeof contentPlanSchema>;
