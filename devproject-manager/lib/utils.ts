import { clsx, type ClassValue } from "clsx";
import { format, formatDistanceToNowStrict, parseISO } from "date-fns";
import { twMerge } from "tailwind-merge";
import type {
  ContentPlatform,
  ContentStatus,
  ProjectPriority,
  ProjectStatus,
} from "@/types/project";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

const LABEL_OVERRIDES: Record<string, string> = {
  youtube_shorts: "YouTube Shorts",
};

export function formatLabel(value: string) {
  return (
    LABEL_OVERRIDES[value] ??
    value
      .replaceAll("_", " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "No date";

  try {
    return format(parseISO(value), "MMM d, yyyy");
  } catch {
    return "Invalid date";
  }
}

export function daysSince(value: string | null | undefined) {
  if (!value) return "Not started";

  try {
    return formatDistanceToNowStrict(parseISO(value), { addSuffix: false });
  } catch {
    return "Unknown";
  }
}

export function clampProgress(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function calculatePercent(completed: number, total: number) {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

export function parseStackInput(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function joinStack(value: string[] | null | undefined) {
  return value?.join(", ") ?? "";
}

export function getInitials(value?: string | null) {
  if (!value) return "DP";

  return value
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export const statusClass: Record<ProjectStatus, string> = {
  idea: "border-sky-500/30 bg-sky-500/10 text-sky-200",
  planning: "border-violet-500/30 bg-violet-500/10 text-violet-200",
  building: "border-teal-500/30 bg-teal-500/10 text-teal-200",
  testing: "border-amber-500/30 bg-amber-500/10 text-amber-100",
  published: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  archived: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
};

export const priorityClass: Record<ProjectPriority, string> = {
  low: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-100",
  high: "border-rose-500/30 bg-rose-500/10 text-rose-200",
};

export const contentStatusClass: Record<ContentStatus, string> = {
  idea: "border-sky-500/30 bg-sky-500/10 text-sky-200",
  drafted: "border-violet-500/30 bg-violet-500/10 text-violet-200",
  recorded: "border-amber-500/30 bg-amber-500/10 text-amber-100",
  edited: "border-teal-500/30 bg-teal-500/10 text-teal-200",
  published: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
};

export const platformClass: Record<ContentPlatform, string> = {
  instagram: "border-pink-500/30 bg-pink-500/10 text-pink-200",
  linkedin: "border-blue-500/30 bg-blue-500/10 text-blue-200",
  youtube_shorts: "border-red-500/30 bg-red-500/10 text-red-200",
  tiktok: "border-cyan-500/30 bg-cyan-500/10 text-cyan-100",
};
