import {
  Activity,
  BarChart3,
  CalendarDays,
  FolderKanban,
  Home,
  LibraryBig,
  Settings,
} from "lucide-react";

export const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/content-calendar", label: "Content Calendar", icon: CalendarDays },
  { href: "/library-notes", label: "Library Notes", icon: LibraryBig },
  { href: "/activity", label: "Activity", icon: Activity },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];
