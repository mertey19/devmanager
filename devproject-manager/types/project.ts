import type { Tables } from "./database";

export type Project = Tables<"projects">;
export type Todo = Tables<"todos">;
export type ReadmeChecklistItem = Tables<"readme_checklist_items">;
export type ContentPlan = Tables<"content_plans">;
export type LibraryNote = Tables<"library_notes">;
export type ActivityLog = Tables<"activity_logs">;
export type Profile = Tables<"profiles">;

export type ProjectStatus = Project["status"];
export type ProjectPriority = Project["priority"];
export type ContentPlatform = ContentPlan["platform"];
export type ContentType = ContentPlan["content_type"];
export type ContentStatus = ContentPlan["status"];

export const PROJECT_STATUSES: ProjectStatus[] = [
  "idea",
  "planning",
  "building",
  "testing",
  "published",
  "archived",
];

export const PROJECT_PRIORITIES: ProjectPriority[] = ["low", "medium", "high"];

export const CONTENT_PLATFORMS: ContentPlatform[] = [
  "instagram",
  "linkedin",
  "youtube_shorts",
  "tiktok",
];

export const CONTENT_TYPES: ContentType[] = [
  "reel",
  "carousel",
  "post",
  "story",
];

export const CONTENT_STATUSES: ContentStatus[] = [
  "idea",
  "drafted",
  "recorded",
  "edited",
  "published",
];

export const README_DEFAULT_ITEMS = [
  "Project title",
  "Short description",
  "Features section",
  "Tech stack section",
  "Installation guide",
  "Usage guide",
  "Screenshots placeholder",
  "Folder structure",
  "Future improvements",
  "License section",
];

export const REEL_TEMPLATE = [
  "Hook",
  "Problem",
  "Demo",
  "Tech stack",
  "Result",
  "GitHub CTA",
];

export const CAROUSEL_TEMPLATE = [
  "Slide 1: Project name",
  "Slide 2: Problem",
  "Slide 3: Solution",
  "Slide 4: Features",
  "Slide 5: Tech stack",
  "Slide 6: What I learned",
  "Slide 7: GitHub CTA",
];
