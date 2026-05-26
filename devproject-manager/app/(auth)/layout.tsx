import Link from "next/link";
import { CheckCircle2, Code2, Rocket, Sparkles } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background px-4 py-8">
      {/* Decorative background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -left-32 -top-32 size-[480px] rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-40 -right-20 size-[520px] rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute right-1/3 top-1/4 size-[280px] rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-6xl items-center justify-center">
        <div className="animate-scale-in grid w-full overflow-hidden rounded-2xl border border-border bg-card/80 shadow-2xl backdrop-blur-xl lg:grid-cols-[0.9fr_1.1fr]">
          <section className="relative hidden overflow-hidden bg-gradient-to-br from-secondary via-secondary to-primary/10 p-10 lg:block">
            {/* Decorative glow */}
            <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-primary/20 blur-2xl" />
            <div className="pointer-events-none absolute bottom-0 left-0 size-64 rounded-full bg-accent/10 blur-3xl" />

            <Link href="/" className="group relative flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-gradient-to-br from-primary to-primary/70 text-primary-foreground shadow-lg transition-transform group-hover:scale-105">
                <Code2 className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">DevProject Manager</p>
                <p className="text-xs text-muted-foreground">Developer launch OS</p>
              </div>
            </Link>

            <div className="relative mt-16 space-y-6">
              <h1 className="max-w-md text-4xl font-semibold tracking-tight text-balance">
                Bring your code, README, and content plan into one calm dashboard.
              </h1>
              <p className="max-w-md text-sm leading-6 text-muted-foreground">
                Plan software ideas, track GitHub progress, prepare educational
                library notes, and export a project summary when it is time to
                publish.
              </p>

              <ul className="mt-10 space-y-3 text-sm">
                {[
                  { icon: CheckCircle2, text: "Todo checklist with overdue alerts" },
                  { icon: Sparkles, text: "Content scripts: reels, carousels, posts" },
                  { icon: Rocket, text: "Launch-ready Markdown / JSON export" },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-muted-foreground">
                    <span className="flex size-7 items-center justify-center rounded-md bg-background/60 text-primary ring-1 ring-border">
                      <Icon className="size-3.5" />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section className="p-6 sm:p-10">{children}</section>
        </div>
      </div>
    </main>
  );
}
