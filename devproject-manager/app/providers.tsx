"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { AccentProvider } from "@/components/providers/AccentProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <AccentProvider>
        {children}
        <Toaster
          richColors
          closeButton
          position="top-right"
          expand={false}
          toastOptions={{
            style: {
              border: "1px solid var(--border)",
              borderRadius: "10px",
            },
          }}
        />
      </AccentProvider>
    </ThemeProvider>
  );
}
