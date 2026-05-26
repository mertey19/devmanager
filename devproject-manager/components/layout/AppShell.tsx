"use client";

import { useState } from "react";
import { Header } from "./Header";
import { KeyboardShortcuts } from "./KeyboardShortcuts";
import { QuickAddTodo } from "./QuickAddTodo";
import { ScrollToTop } from "./ScrollToTop";
import { Sidebar } from "./Sidebar";

type AppShellProps = {
  email?: string;
  fullName?: string | null;
  children: React.ReactNode;
};

export function AppShell({ email, fullName, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        <Sidebar
          mobileOpen={sidebarOpen}
          onMobileClose={() => setSidebarOpen(false)}
        />
        <div className="min-w-0 flex-1">
          <Header
            email={email}
            fullName={fullName}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
          <main className="animate-fade-in mx-auto w-full max-w-7xl px-4 py-6 lg:px-6">
            {children}
          </main>
        </div>
      </div>
      <ScrollToTop />
      <KeyboardShortcuts />
      <QuickAddTodo />
    </div>
  );
}
