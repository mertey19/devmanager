"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "devproject:pinned-projects";

function readPinned(): string[] {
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

function writePinned(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    // Notify other components in the same tab
    window.dispatchEvent(new CustomEvent("devproject:pinned-changed"));
  } catch {
    /* no-op */
  }
}

export function usePinnedProjects() {
  const [pinned, setPinned] = useState<string[]>([]);

  useEffect(() => {
    setPinned(readPinned());

    const handleChange = () => setPinned(readPinned());
    window.addEventListener("storage", handleChange);
    window.addEventListener("devproject:pinned-changed", handleChange);
    return () => {
      window.removeEventListener("storage", handleChange);
      window.removeEventListener("devproject:pinned-changed", handleChange);
    };
  }, []);

  const isPinned = useCallback(
    (id: string) => pinned.includes(id),
    [pinned],
  );

  const togglePin = useCallback((id: string) => {
    const current = readPinned();
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [id, ...current].slice(0, 20); // cap at 20
    writePinned(next);
    setPinned(next);
  }, []);

  const removePin = useCallback((id: string) => {
    const next = readPinned().filter((x) => x !== id);
    writePinned(next);
    setPinned(next);
  }, []);

  return { pinned, isPinned, togglePin, removePin };
}
