import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Code2,
  FolderGit2,
  LibraryBig,
  ListChecks,
  Rocket,
  Share2,
} from "lucide-react";
import { HomeSetupNotice } from "@/components/auth/HomeSetupNotice";

const features = [
  {
    icon: Code2,
    title: "Project idea workspace",
    description:
      "Capture the problem, solution, category, priority, status, stack, GitHub repo, demo link, dates, and progress.",
  },
  {
    icon: CheckCircle2,
    title: "Development todos",
    description:
      "Track active and completed engineering tasks with priority badges, due dates, and completion analytics.",
  },
  {
    icon: ListChecks,
    title: "README readiness",
    description:
      "Start every project with a practical checklist for title, features, stack, install, usage, screenshots, and license.",
  },
  {
    icon: Share2,
    title: "Content launch plans",
    description:
      "Plan reels, carousels, LinkedIn posts, hooks, captions, scripts, hashtags, and publish dates.",
  },
  {
    icon: LibraryBig,
    title: "Library notes",
    description:
      "Turn technologies into educational carousel notes: what it is, what it does, why you used it, and project role.",
  },
  {
    icon: BarChart3,
    title: "Portfolio analytics",
    description:
      "See project status distribution, content pipeline health, README averages, progress, and most used technologies.",
  },
];

const steps = [
  "Create a software project idea",
  "Add stack, links, dates, status, and progress",
  "Track todos and README readiness",
  "Plan social content and library education notes",
  "Export a Markdown summary for GitHub or your portfolio",
];

const stack = [
  "Next.js App Router",
  "TypeScript",
  "Tailwind CSS",
  "Supabase Auth",
  "Supabase RLS",
  "React Hook Form",
  "Zod",
  "Recharts",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <HomeSetupNotice />
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 opacity-80">
          <div className="absolute inset-x-0 top-0 h-72 bg-[linear-gradient(120deg,rgba(45,212,191,0.24),rgba(251,191,36,0.14),rgba(56,189,248,0.18))]" />
          <div className="absolute left-1/2 top-24 h-[560px] w-[1040px] -translate-x-1/2 rounded-[32px] border border-border bg-card/55 p-4 shadow-2xl backdrop-blur">
            <div className="grid h-full gap-4 md:grid-cols-[240px_1fr]">
              <div className="hidden rounded-2xl bg-background/80 p-4 md:block">
                <div className="mb-6 flex items-center gap-3">
                  <div className="size-9 rounded-md bg-primary" />
                  <div className="space-y-2">
                    <div className="h-3 w-28 rounded bg-muted" />
                    <div className="h-2 w-16 rounded bg-muted" />
                  </div>
                </div>
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="mb-3 h-9 rounded-md bg-muted/70" />
                ))}
              </div>
              <div className="rounded-2xl bg-background/80 p-4">
                <div className="grid gap-3 md:grid-cols-4">
                  {Array.from({ length: 4 }).map((_, index) => (
                    <div key={index} className="h-24 rounded-lg border border-border bg-card/80" />
                  ))}
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-[0.9fr_1.1fr]">
                  <div className="h-64 rounded-lg border border-border bg-card/80" />
                  <div className="h-64 rounded-lg border border-border bg-card/80" />
                </div>
                <div className="mt-4 h-24 rounded-lg border border-border bg-card/80" />
              </div>
            </div>
          </div>
        </div>

        <div className="relative mx-auto flex min-h-[720px] max-w-7xl flex-col justify-between px-4 py-6 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Code2 className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold">DevProject Manager</p>
                <p className="text-xs text-muted-foreground">Developer productivity dashboard</p>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center rounded-md px-4 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                Get Started
              </Link>
            </div>
          </nav>

          <div className="max-w-3xl pb-20 pt-28">
            <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
              <Rocket className="size-3.5 text-primary" />
              Built for developers who build in public
            </div>
            <h1 className="text-balance text-5xl font-semibold tracking-normal sm:text-6xl lg:text-7xl">
              Manage software projects from idea to published story.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
              Track GitHub repos, todos, README readiness, tech stack, content
              hooks, library notes, and launch analytics in one focused dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/register"
                className="animate-pulse-ring inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition hover:scale-[1.02] hover:bg-primary/90 hover:shadow-md active:scale-[0.98]"
              >
                Get Started
              </Link>
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-md border border-border bg-card/80 px-5 text-sm font-medium backdrop-blur transition hover:border-primary/40 hover:bg-muted"
              >
                Open Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-normal">Features</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            DevProject Manager is organized around the real way developers move
            from idea, to code, to README, to social proof.
          </p>
        </div>
        <div className="stagger mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="hover-lift group rounded-lg border border-border bg-card p-5"
              >
                <div className="flex size-10 items-center justify-center rounded-md bg-secondary text-primary transition-transform duration-200 group-hover:scale-110 group-hover:rotate-3">
                  <Icon className="size-5" />
                </div>
                <h3 className="mt-5 text-base font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-y border-border bg-card/60">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <h2 className="text-3xl font-semibold tracking-normal">Screenshots placeholder</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              Replace this preview with product screenshots once your Supabase
              project is connected and seeded with real portfolio projects.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-background p-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <span className="size-3 rounded-full bg-rose-400" />
              <span className="size-3 rounded-full bg-amber-400" />
              <span className="size-3 rounded-full bg-emerald-400" />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border border-border bg-card p-4">
                <FolderMetric label="Projects" value="12" />
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <FolderMetric label="README avg" value="78%" />
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <FolderMetric label="Content posts" value="34" />
              </div>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-[1fr_0.7fr]">
              <div className="rounded-lg border border-border bg-card p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-medium">Project Progress</span>
                  <FolderGit2 className="size-4 text-muted-foreground" />
                </div>
                {["DevProject Manager", "Recipe API", "Portfolio CMS"].map((item, index) => (
                  <div key={item} className="mb-4">
                    <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                      <span>{item}</span>
                      <span>{[84, 52, 36][index]}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-primary"
                        style={{ width: `${[84, 52, 36][index]}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <span className="text-sm font-medium">Upcoming Content</span>
                {["Reel", "Carousel", "LinkedIn"].map((item) => (
                  <div key={item} className="mt-3 rounded-md bg-muted p-3 text-xs text-muted-foreground">
                    {item} draft
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <h2 className="text-3xl font-semibold tracking-normal">How it works</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            A repeatable workflow for students, indie developers, portfolio
            builders, and content creators.
          </p>
        </div>
        <ol className="space-y-3">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3 rounded-lg border border-border bg-card p-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground">
                {index + 1}
              </span>
              <span className="pt-1 text-sm font-medium">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-border bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 className="text-3xl font-semibold tracking-normal">Tech stack</h2>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Modern, type-safe, RLS-secured, and ready to deploy.
              </p>
            </div>
            <CalendarDays className="size-10 text-primary" />
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            {stack.map((item) => (
              <span
                key={item}
                className="rounded-md border border-border bg-background px-3 py-2 text-sm font-medium"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-16 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <h2 className="text-2xl font-semibold tracking-normal">Ready to organize your builds?</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Start with one project idea and turn it into a shipped GitHub story.
          </p>
        </div>
        <Link
          href="/register"
          className="inline-flex h-12 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground shadow-sm transition hover:bg-primary/90"
        >
          Get Started
        </Link>
      </footer>
    </main>
  );
}

function FolderMetric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold">{value}</p>
    </div>
  );
}
