"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { SetupBanner } from "@/components/auth/SetupBanner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const forgotSchema = z.object({
  email: z.string().email("Enter a valid email address."),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [configured, setConfigured] = useState(true);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setConfigured(isSupabaseConfigured());
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotValues) {
    if (!configured) {
      toast.error("Set up Supabase first — see the instructions above.");
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/settings`,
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

    setSent(true);
    toast.success("Password reset email sent. Check your inbox.");
  }

  return (
    <div className="mx-auto max-w-md">
      {!configured && <SetupBanner />}

      {sent ? (
        <div className="animate-fade-in rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-4">
          <p className="text-sm font-semibold text-emerald-200">Reset link sent</p>
          <p className="mt-1 text-xs text-muted-foreground">
            If an account exists with that email, you&apos;ll receive a secure
            reset link shortly. Click it to set a new password.
          </p>
        </div>
      ) : null}

      <div className={sent ? "mt-6" : ""}>
        <h1 className="text-2xl font-semibold tracking-normal">
          Reset password
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Supabase will send a secure reset link to your email.
        </p>
      </div>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit(onSubmit)}>
        <Field label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" {...register("email")} />
        </Field>
        <Button
          type="submit"
          className="w-full"
          disabled={isSubmitting || !configured}
          title={!configured ? "Configure Supabase first" : undefined}
        >
          <Mail className="size-4" />
          {isSubmitting ? "Sending..." : sent ? "Resend reset link" : "Send reset link"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-foreground">
        Remembered it?{" "}
        <Link className="font-medium text-foreground" href="/login">
          Back to login
        </Link>
      </p>
    </div>
  );
}
