/**
 * One-time setup (run locally, never in production code paths):
 *   node scripts/create_super_admin.mjs
 *
 * 1. Create the auth user first in Supabase Dashboard -> Authentication -> Users
 *    (email vvanjaneyatemple@gmail.com, strong password, Auto-confirm ON).
 *    Never share that password in chat or code.
 * 2. Run this script. It links that user to admin_profiles as super_admin.
 */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match) env[match[1]] = match[2].trim();
}

const email = process.env.SUPER_ADMIN_EMAIL || "vvanjaneyatemple@gmail.com";
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data, error } = await supabase.auth.admin.listUsers({ perPage: 50 });
if (error) {
  console.error("Could not list users:", error.message);
  process.exit(1);
}

const user = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
if (!user) {
  console.error(
    `No auth user found for ${email}. Create it first in Supabase Dashboard -> Authentication -> Users -> Add user (Auto-confirm ON).`,
  );
  process.exit(1);
}

const { data: existing } = await supabase
  .from("admin_profiles")
  .select("id, role, status")
  .eq("auth_user_id", user.id)
  .maybeSingle();

if (existing) {
  console.log(`Admin profile already exists (role=${existing.role}, status=${existing.status}).`);
  process.exit(0);
}

const { error: insertError } = await supabase.from("admin_profiles").insert({
  auth_user_id: user.id,
  full_name: "Temple Super Admin",
  role: "super_admin",
  status: "active",
});

if (insertError) {
  console.error("Could not create admin profile:", insertError.message);
  process.exit(1);
}

console.log(`Super Admin profile created for ${email}.`);
