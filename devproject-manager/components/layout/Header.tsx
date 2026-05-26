"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Menu, Moon, Search, SunMedium } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn, getInitials } from "@/lib/utils";
import { CommandPalette } from "./CommandPalette";
import { navItems } from "./nav-items";

type HeaderProps = {
  email?: string;
  fullName?: string | null;
  onOpenSidebar?: () => void;
};

export function Header({ email, fullName, onOpenSidebar }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const supabase = createClient();
  const [paletteOpen, setPaletteOpen] = useState(false);

  async function handleSignOut() {
    await supabase.auth.signOut();
    toast.success("Signed out.");
    router.replace("/login");
    router.refresh();
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="flex min-h-16 items-center justify-between gap-3 px-4 lg:px-6">
        <div className="flex min-w-0 items-center gap-3">
          {onOpenSidebar ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={onOpenSidebar}
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </Button>
          ) : null}
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">
              {fullName || email || "Developer workspace"}
            </p>
            <p className="text-xs text-muted-foreground">
              Ship the project, then show the work.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="hidden gap-2 text-xs text-muted-foreground sm:inline-flex"
            onClick={() => setPaletteOpen(true)}
            title="Search projects (Ctrl+K)"
          >
            <Search className="size-3.5" />
            Search
            <kbd className="ml-2 rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
              Ctrl K
            </kbd>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="sm:hidden"
            onClick={() => setPaletteOpen(true)}
            title="Search (Ctrl+K)"
            aria-label="Open command palette"
          >
            <Search className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            title="Toggle theme"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          >
            {resolvedTheme === "dark" ? (
              <SunMedium className="size-4" />
            ) : (
              <Moon className="size-4" />
            )}
          </Button>
          <div className="relative hidden sm:flex">
            <div className="flex size-9 items-center justify-center rounded-md bg-gradient-to-br from-secondary to-secondary/70 text-xs font-semibold text-secondary-foreground ring-1 ring-border">
              {getInitials(fullName || email)}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500 ring-2 ring-background" />
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSignOut}
          >
            <LogOut className="size-4" />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </div>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />

      <nav className="flex gap-1 overflow-x-auto border-t border-border px-3 py-2 lg:hidden">
        {navItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative inline-flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-xs font-medium text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground",
                active && "bg-secondary text-foreground",
              )}
            >
              <Icon className="size-4 transition-transform group-hover:scale-110" />
              {item.label}
              {active && (
                <span className="absolute inset-x-3 -bottom-2 h-0.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
