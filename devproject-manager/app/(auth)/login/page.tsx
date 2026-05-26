"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LogIn } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { SetupBanner } from "@/components/auth/SetupBanner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md">
          <div className="h-8 w-24 rounded-md bg-muted" />
          <div className="mt-4 h-4 w-64 rounded-md bg-muted" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectedFrom = searchParams.get("redirectedFrom") || "/dashboard";
  const supabase = createClient();
  const [configured, setConfigured] = useState(true);

  // Check on mount (avoids SSR/CSR mismatch on the banner)
  useEffect(() => {
    setConfigured(isSupabaseConfigured());
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginValues) {
    if (!configured) {
      toast.error("Set up Supabase first — see the instructions above.");
      return;
    }

    const { error } = await supabase.auth.signInWithPassword(values);

    if (error) {
      // Catch the most common "not configured" / "wrong URL" failures
      const message = error.message.toLowerCase();
      if (message.includes("fetch") || message.includes("failed")) {
        toast.error("Cannot reach Supabase — check your NEXT_PUBLIC_SUPABASE_URL.");
        return;
      }
      if (message.includes("invalid")) {
        toast.error("Email or password is incorrect.");
        return;
      }
      toast.error(error.message);
      return;
    }

    toast.success("Welcome back.");
    router.replace(redirectedFrom);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      {!configured && <SetupBanner />}

      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Log in</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Continue tracking projects, todos, README readiness, and content plans.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <Input
            type="password"
            autoComplete="current-password"
            {...register("password")}
          />
        </Field>
        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || !configured}
          title={!configured ? "Configure Supabase first" : undefined}
        >
          <LogIn className="size-4" />
          {isSubmitting ? "Logging in..." : "Log in"}
        </Button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
        <Link className="hover:text-foreground" href="/register">
          Create an account
        </Link>
        <Link className="hover:text-foreground" href="/forgot-password">
          Forgot password?
        </Link>
      </div>
    </div>
  );
}
