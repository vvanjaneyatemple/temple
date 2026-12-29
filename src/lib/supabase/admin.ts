import { createClient } from "@supabase/supabase-js";

/**
 * Privileged server-only client. Use ONLY for inviting admins or background jobs.
 * Regular admin edits should use the user's own session via createSupabaseServerClient().
 */
export function createSupabaseAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY");
  }

  return createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
