"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Palette, Save, ShieldCheck } from "lucide-react";
import { useTheme } from "next-themes";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PageSkeleton } from "@/components/ui/skeleton";
import { ACCENTS, useAccent, type Accent } from "@/components/providers/AccentProvider";
import { createClient } from "@/lib/supabase/client";
import { profileSchema, type ProfileFormValues } from "@/lib/validations/profile.schema";
import { cn, formatLabel, getInitials } from "@/lib/utils";
import { CONTENT_PLATFORMS, PROJECT_STATUSES, type Profile } from "@/types/project";

const ACCENT_SWATCHES: Record<Accent, { label: string; light: string; dark: string }> = {
  teal:   { label: "Teal (default)", light: "#0f766e", dark: "#2dd4bf" },
  blue:   { label: "Blue",   light: "#2563eb", dark: "#60a5fa" },
  purple: { label: "Purple", light: "#7c3aed", dark: "#a78bfa" },
  rose:   { label: "Rose",   light: "#e11d48", dark: "#fb7185" },
  amber:  { label: "Amber",  light: "#d97706", dark: "#fbbf24" },
};

type SettingsClientProps = {
  userId: string;
  email?: string;
};

const passwordSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type PasswordValues = z.infer<typeof passwordSchema>;

export function SettingsClient({ userId, email }: SettingsClientProps) {
  const supabase = createClient();
  const { setTheme, resolvedTheme } = useTheme();
  const { accent, setAccent } = useAccent();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: "",
      username: "",
      default_content_platform: "instagram",
      default_project_status: "idea",
      theme_preference: "dark",
    },
  });
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "" },
  });

  const themePreference = watch("theme_preference");

  useEffect(() => {
    async function loadProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        toast.error(error.message);
      }

      const safeProfile =
        data ??
        ({
          id: userId,
          full_name: "",
          username: "",
          avatar_url: null,
          default_content_platform: "instagram",
          default_project_status: "idea",
          theme_preference: "dark",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        } satisfies Profile);

      setProfile(safeProfile);
      reset({
        full_name: safeProfile.full_name ?? "",
        username: safeProfile.username ?? "",
        default_content_platform: safeProfile.default_content_platform,
        default_project_status: safeProfile.default_project_status,
        theme_preference: safeProfile.theme_preference,
      });
      setTheme(safeProfile.theme_preference);
      setLoading(false);
    }

    void loadProfile();
  }, [reset, setTheme, supabase, userId]);

  useEffect(() => {
    if (themePreference) setTheme(themePreference);
  }, [setTheme, themePreference]);

  async function onSubmit(values: ProfileFormValues) {
    const { data, error } = await supabase
      .from("profiles")
      .upsert({
        id: userId,
        full_name: values.full_name || null,
        username: values.username || null,
        default_content_platform: values.default_content_platform,
        default_project_status: values.default_project_status,
        theme_preference: values.theme_preference,
      })
      .select()
      .single();

    if (error) {
      toast.error(error.message);
      return;
    }

    setProfile(data);
    toast.success("Settings saved.");
  }

  async function onPasswordSubmit(values: PasswordValues) {
    const { error } = await supabase.auth.updateUser({ password: values.password });
    if (error) {
      toast.error(error.message);
      return;
    }
    resetPassword();
    toast.success("Password updated.");
  }

  if (loading || !profile) return <PageSkeleton />;

  const displayName = profile.full_name || profile.username || email || "Developer";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">Settings</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Update profile details, defaults for new project/content planning, and theme preference.
        </p>
      </div>

      <Card className="relative overflow-hidden p-5">
        <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-primary/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 size-40 rounded-full bg-accent/10 blur-3xl" />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="relative flex size-16 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/60 text-xl font-bold text-primary-foreground shadow-md ring-2 ring-background">
            {getInitials(displayName)}
            <span className="absolute -bottom-0.5 -right-0.5 flex size-3.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-50" />
              <span className="relative inline-flex size-3.5 rounded-full bg-emerald-500 ring-2 ring-background" />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold">{displayName}</h2>
            <p className="truncate text-xs text-muted-foreground">
              {email || "Authenticated Supabase account"}
            </p>
            {profile.username && profile.username !== displayName ? (
              <p className="text-xs text-muted-foreground">@{profile.username}</p>
            ) : null}
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Profile preferences</CardTitle>
          <CardDescription>{email || "Authenticated Supabase account"}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Full name" error={errors.full_name?.message}>
                <Input {...register("full_name")} />
              </Field>
              <Field label="Username" error={errors.username?.message}>
                <Input placeholder="devbuilder" {...register("username")} />
              </Field>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Field label="Default content platform" error={errors.default_content_platform?.message}>
                <Select {...register("default_content_platform")}>
                  {CONTENT_PLATFORMS.map((platform) => (
                    <option key={platform} value={platform}>
                      {formatLabel(platform)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Default project status" error={errors.default_project_status?.message}>
                <Select {...register("default_project_status")}>
                  {PROJECT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {formatLabel(status)}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Theme preference" error={errors.theme_preference?.message}>
                <Select {...register("theme_preference")}>
                  <option value="dark">Dark</option>
                  <option value="light">Light</option>
                  <option value="system">System</option>
                </Select>
              </Field>
            </div>

            <Button type="submit" disabled={isSubmitting}>
              <Save className="size-4" />
              {isSubmitting ? "Saving..." : "Save settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="size-4 text-primary" />
            Accent color
          </CardTitle>
          <CardDescription>Choose the primary accent — saved per browser, syncs across all pages.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            {ACCENTS.map((id) => {
              const swatch = ACCENT_SWATCHES[id];
              const active = accent === id;
              const color = resolvedTheme === "dark" ? swatch.dark : swatch.light;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setAccent(id);
                    toast.success(`Accent: ${swatch.label}`);
                  }}
                  className={cn(
                    "group flex flex-col items-center gap-2 rounded-lg border p-3 transition-all duration-200",
                    active
                      ? "border-primary bg-secondary shadow-sm"
                      : "border-border bg-background/40 hover:border-primary/40 hover:bg-muted",
                  )}
                  aria-pressed={active}
                >
                  <span
                    className="relative flex size-10 items-center justify-center rounded-full shadow-sm ring-2 ring-background"
                    style={{ background: color }}
                  >
                    {active ? <Check className="size-5 text-white drop-shadow" /> : null}
                  </span>
                  <span className="text-xs font-medium">{swatch.label}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Password</CardTitle>
          <CardDescription>Update your Supabase Auth password after a reset link or while signed in.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-4 sm:flex-row sm:items-end" onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
            <Field className="flex-1" label="New password" error={passwordErrors.password?.message}>
              <Input type="password" autoComplete="new-password" {...registerPassword("password")} />
            </Field>
            <Button type="submit" disabled={isPasswordSubmitting}>
              <ShieldCheck className="size-4" />
              {isPasswordSubmitting ? "Updating..." : "Update password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
