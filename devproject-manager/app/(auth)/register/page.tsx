"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { SetupBanner } from "@/components/auth/SetupBanner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const registerSchema = z.object({
  full_name: z.string().min(2, "Full name must be at least 2 characters."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();
  const [configured, setConfigured] = useState(true);

  useEffect(() => {
    setConfigured(isSupabaseConfigured());
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: "", email: "", password: "" },
  });

  async function onSubmit(values: RegisterValues) {
    if (!configured) {
      toast.error("Set up Supabase first — see the instructions above.");
      return;
    }

    const origin = window.location.origin;
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.full_name },
        emailRedirectTo: `${origin}/auth/callback`,
      },
    });

    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("fetch") || message.includes("failed")) {
        toast.error("Cannot reach Supabase — check your NEXT_PUBLIC_SUPABASE_URL.");
        return;
      }
      toast.error(error.message);
      return;
    }

    toast.success(
      data.session ? "Account created." : "Check your email to confirm signup.",
    );
    router.replace(data.session ? "/dashboard" : "/login");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      {!configured && <SetupBanner />}

      <div>
        <h1 className="text-2xl font-semibold tracking-normal">
          Create your workspace
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Start with one project idea and turn it into a shipped, shareable build.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <Field label="Full name" error={errors.full_name?.message}>
          <Input autoComplete="name" {...register("full_name")} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <Input
            type="password"
            autoComplete="new-password"
            {...register("password")}
          />
        </Field>
        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || !configured}
          title={!configured ? "Configure Supabase first" : undefined}
        >
          <UserPlus className="size-4" />
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link className="font-medium text-foreground" href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}
