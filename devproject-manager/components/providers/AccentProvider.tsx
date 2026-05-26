"use client";

import { createContext, useContext, useEffect, useState } from "react";

export const ACCENTS = ["teal", "blue", "purple", "rose", "amber"] as const;
export type Accent = (typeof ACCENTS)[number];

const STORAGE_KEY = "devproject:accent";
const DEFAULT_ACCENT: Accent = "teal";

type AccentContextValue = {
  accent: Accent;
  setAccent: (accent: Accent) => void;
};

const AccentContext = createContext<AccentContextValue | null>(null);

function applyAccent(accent: Accent) {
  if (typeof document === "undefined") return;
  if (accent === DEFAULT_ACCENT) {
    document.documentElement.removeAttribute("data-accent");
  } else {
    document.documentElement.setAttribute("data-accent", accent);
  }
}

export function AccentProvider({ children }: { children: React.ReactNode }) {
  const [accent, setAccentState] = useState<Accent>(DEFAULT_ACCENT);

  // Read from localStorage on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as Accent | null;
      if (saved && ACCENTS.includes(saved)) {
        setAccentState(saved);
        applyAccent(saved);
      }
    } catch {
      /* no-op */
    }
  }, []);

  const setAccent = (next: Accent) => {
    setAccentState(next);
    applyAccent(next);
    try {
      if (next === DEFAULT_ACCENT) {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      /* no-op */
    }
  };

  return (
    <AccentContext.Provider value={{ accent, setAccent }}>
      {children}
    </AccentContext.Provider>
  );
}

export function useAccent() {
  const ctx = useContext(AccentContext);
  if (!ctx) throw new Error("useAccent must be used within AccentProvider");
  return ctx;
}

/** Inline script that runs before hydration to prevent FOUC. */
export const accentBootScript = `(function(){try{var k='${STORAGE_KEY}';var v=localStorage.getItem(k);if(v&&['blue','purple','rose','amber'].indexOf(v)!==-1){document.documentElement.setAttribute('data-accent',v);}}catch(e){}})();`;
