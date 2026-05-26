"use client";

import { useEffect, useState } from "react";
import { Keyboard, X } from "lucide-react";

type Shortcut = {
  keys: string[];
  description: string;
};

const SHORTCUTS: { group: string; items: Shortcut[] }[] = [
  {
    group: "Global",
    items: [
      { keys: ["Ctrl", "K"], description: "Open command palette / search" },
      { keys: ["Ctrl", "Shift", "T"], description: "Quick add todo" },
      { keys: ["?"], description: "Show this help" },
      { keys: ["Esc"], description: "Close dialog / palette" },
    ],
  },
  {
    group: "Command palette",
    items: [
      { keys: ["↑", "↓"], description: "Navigate results" },
      { keys: ["Enter"], description: "Open selected item" },
      { keys: ["Esc"], description: "Close palette" },
    ],
  },
  {
    group: "Tips",
    items: [
      { keys: ["Click"], description: "Tech badge on a card filters projects" },
      { keys: ["Click"], description: "Star icon pins a project to the sidebar" },
      { keys: ["Click"], description: "Today / Tomorrow shortcuts on date inputs" },
    ],
  },
];

export function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // Ignore when typing in inputs
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.key === "?" && !isEditable) {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Lock body scroll while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="animate-fade-in fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-[12vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div
        className="animate-scale-in w-full max-w-xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
        role="dialog"
        aria-modal="true"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Keyboard className="size-4 text-primary" />
            <h2 className="text-sm font-semibold">Keyboard shortcuts</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1 text-muted-foreground transition hover:bg-muted hover:text-foreground"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="max-h-[60vh] space-y-5 overflow-y-auto p-5">
          {SHORTCUTS.map((group) => (
            <div key={group.group}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.group}
              </p>
              <ul className="space-y-1.5">
                {group.items.map((shortcut, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-foreground">{shortcut.description}</span>
                    <div className="flex shrink-0 gap-1">
                      {shortcut.keys.map((key, j) => (
                        <kbd
                          key={j}
                          className="inline-flex h-6 min-w-6 items-center justify-center rounded border border-border bg-background px-1.5 font-mono text-[11px] font-medium"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-border bg-muted/30 px-4 py-2 text-xs text-muted-foreground">
          Press <kbd className="rounded border border-border bg-background px-1 font-mono">?</kbd> anytime to toggle this dialog.
        </div>
      </div>
    </div>
  );
}
