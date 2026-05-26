import { AlertTriangle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Shown at the very top of the marketing home page when Supabase isn't
 * configured yet, so the user clicks "Get Started" knowing what to expect.
 * Renders nothing once env vars are set.
 */
export function HomeSetupNotice() {
  if (isSupabaseConfigured()) return null;

  return (
    <div className="border-b border-amber-500/30 bg-amber-500/10">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-2.5 text-xs sm:px-6 lg:px-8">
        <AlertTriangle className="size-4 shrink-0 text-amber-300" />
        <p className="text-amber-100">
          <span className="font-semibold">Setup required:</span>{" "}
          <span className="text-amber-200/80">
            Connect a Supabase project so login works. Takes 5 minutes.
          </span>
        </p>
        <Link
          href="/login"
          className="ml-auto inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-medium text-amber-100 transition hover:bg-amber-500/25"
        >
          See setup steps
          <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}
