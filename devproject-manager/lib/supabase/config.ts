/**
 * Detects whether real Supabase credentials are present.
 * Falls back to placeholders in the client files when env vars are missing,
 * which is the cause of "can't log in" errors during local setup.
 */
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

  const isPlaceholder =
    !url ||
    !key ||
    url.includes("placeholder") ||
    url.includes("your-project") ||
    key.includes("placeholder") ||
    key.includes("your-anon-key");

  return {
    url,
    key,
    isConfigured: !isPlaceholder,
  };
}

export function isSupabaseConfigured() {
  return getSupabaseConfig().isConfigured;
}
