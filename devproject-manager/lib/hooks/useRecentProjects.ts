"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "devproject:recent-projects";
const MAX_RECENT = 8;
const EVENT_NAME = "devproject:recent-changed";

function readRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeRecent(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    window.dispatchEvent(new CustomEvent(EVENT_NAME));
  } catch {
    /* no-op */
  }
}

export function useRecentProjects() {
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    setRecent(readRecent());
    const handler = () => setRecent(readRecent());
    window.addEventListener("storage", handler);
    window.addEventListener(EVENT_NAME, handler);
    return () => {
      window.removeEventListener("storage", handler);
      window.removeEventListener(EVENT_NAME, handler);
    };
  }, []);

  /** Move `id` to the front of the recents list. */
  const pushRecent = useCallback((id: string) => {
    const current = readRecent();
    const next = [id, ...current.filter((x) => x !== id)].slice(0, MAX_RECENT);
    if (
      current.length === next.length &&
      current.every((x, i) => x === next[i])
    ) {
      return;
    }
    writeRecent(next);
    setRecent(next);
  }, []);

  const clearRecent = useCallback(() => {
    writeRecent([]);
    setRecent([]);
  }, []);

  return { recent, pushRecent, clearRecent };
}
