"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  ExternalLink,
  FileCode2,
  KeyRound,
  ListChecks,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ENV_TEMPLATE = `NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...your-anon-key`;

export function SetupBanner() {
  const [copied, setCopied] = useState(false);

  async function copyEnv() {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* no-op */
    }
  }

  return (
    <div className="animate-slide-up mb-6 overflow-hidden rounded-xl border border-amber-500/40 bg-amber-500/5">
      <div className="flex items-start gap-3 border-b border-amber-500/20 bg-amber-500/10 px-4 py-3">
        <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-300" />
        <div>
          <p className="text-sm font-semibold text-amber-100">
            Supabase is not configured
          </p>
          <p className="text-xs leading-5 text-amber-200/80">
            Login won&apos;t work until you connect a Supabase project. Follow the 3 steps below.
          </p>
        </div>
      </div>

      <ol className="space-y-4 p-4 text-sm">
        <li className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-xs font-semibold text-amber-100">
            1
          </span>
          <div className="flex-1">
            <p className="font-medium">Create a free Supabase project</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Go to{" "}
              <a
                className="inline-flex items-center gap-1 text-primary hover:underline"
                href="https://supabase.com/dashboard"
                target="_blank"
                rel="noopener noreferrer"
              >
                supabase.com/dashboard
                <ExternalLink className="size-3" />
              </a>{" "}
              and click <span className="font-mono">New project</span>. Pick any region and password.
            </p>
          </div>
        </li>

        <li className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-xs font-semibold text-amber-100">
            2
          </span>
          <div className="flex-1">
            <p className="font-medium flex items-center gap-1.5">
              <ListChecks className="size-3.5" />
              Run the database schema
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              In the Supabase dashboard open{" "}
              <span className="font-mono">SQL Editor</span>, paste the contents of{" "}
              <span className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">
                supabase/migrations/001_initial_schema.sql
              </span>{" "}
              and run it. This creates the projects / todos / content_plans / library_notes tables with RLS.
            </p>
          </div>
        </li>

        <li className="flex gap-3">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-amber-500/20 text-xs font-semibold text-amber-100">
            3
          </span>
          <div className="flex-1">
            <p className="font-medium flex items-center gap-1.5">
              <KeyRound className="size-3.5" />
              Add credentials to .env.local
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              In Supabase, go to <span className="font-mono">Settings → API</span> and copy{" "}
              <span className="font-mono">Project URL</span> +{" "}
              <span className="font-mono">anon public</span> key. Then create{" "}
              <span className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">.env.local</span>{" "}
              at the project root with:
            </p>

            <div className="relative mt-3">
              <pre className="overflow-x-auto rounded-md border border-border bg-background/60 p-3 font-mono text-[11px] leading-5">
{ENV_TEMPLATE}
              </pre>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={copyEnv}
                className="absolute right-2 top-2"
              >
                {copied ? (
                  <>
                    <Check className="size-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="size-3" />
                    Copy
                  </>
                )}
              </Button>
            </div>

            <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
              <FileCode2 className="mt-0.5 size-3 shrink-0 text-primary" />
              After saving, <span className="font-medium">restart the dev server</span>{" "}
              (<span className="font-mono">npm run dev</span>) so Next.js loads the new env vars.
            </p>
          </div>
        </li>
      </ol>
    </div>
  );
}
