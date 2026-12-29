"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type CreateUserState = {
  error?: string;
  tempPassword?: string;
  email?: string;
};

function generateTempPassword(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const randomPart = [...bytes]
    .map((b) => b.toString(36).padStart(2, "0"))
    .join("")
    .slice(0, 16);
  return `Temple-${randomPart}-9!`;
}

function revalidateUsers() {
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}

/**
 * Create a new admin login (Super Admin only). There is no public sign-up:
 * the Super Admin creates the account, receives a one-time temporary
 * password to hand over privately, and the person changes it after login.
 */
export async function createAdminUser(
  _prev: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const full_name = String(formData.get("full_name") ?? "").trim() || null;
  const roleRaw = String(formData.get("role") ?? "content_admin");
  const role = roleRaw === "super_admin" ? "super_admin" : "content_admin";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }

  const { data: usersData, error: listError } = await admin.auth.admin.listUsers({
    perPage: 500,
  });
  if (listError) return { error: `Could not read existing users: ${listError.message}` };
  if (usersData.users.some((u) => u.email?.toLowerCase() === email)) {
    return {
      error:
        "An account with this email already exists. Use the role/status controls below instead.",
    };
  }

  const tempPassword = generateTempPassword();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: full_name ? { full_name } : undefined,
  });
  if (createError || !created.user) {
    return { error: createError?.message ?? "Could not create the login account." };
  }

  const { error: profileError } = await supabase.from("admin_profiles").insert({
    auth_user_id: created.user.id,
    full_name,
    role,
    status: "active",
  });

  if (profileError) {
    // Roll back the auth account so a retry starts clean.
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: `Could not save the admin profile: ${profileError.message}` };
  }

  revalidateUsers();
  return { tempPassword, email };
}

async function countActiveSupers(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
): Promise<number> {
  const { count } = await supabase
    .from("admin_profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "super_admin")
    .eq("status", "active");
  return count ?? 0;
}

export async function setUserRoleStatus(formData: FormData) {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("profile_id") ?? "");
  const role = String(formData.get("role") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["super_admin", "content_admin"].includes(role) || !["active", "disabled"].includes(status)) {
    return;
  }

  const { data: target } = await supabase
    .from("admin_profiles")
    .select("role, status")
    .eq("id", id)
    .maybeSingle();
  if (!target) return;

  const demotingSuper =
    target.role === "super_admin" &&
    target.status === "active" &&
    (role !== "super_admin" || status !== "active");
  if (demotingSuper && (await countActiveSupers(supabase)) <= 1) {
    // Keep quietly unchanged — the DB trigger enforces the same guard.
    return;
  }

  const { error } = await supabase
    .from("admin_profiles")
    .update({ role, status })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateUsers();
}

/**
 * Completely remove a login account. Deleting the Auth user cascades to the
 * admin profile. The last active Super Admin can never be removed (checked
 * here and by a DB trigger on admin_profiles).
 */
export async function deleteAdminUser(formData: FormData) {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  const authUserId = String(formData.get("auth_user_id") ?? "");
  if (!authUserId) return;

  const { data: target } = await supabase
    .from("admin_profiles")
    .select("id, role, status")
    .eq("auth_user_id", authUserId)
    .maybeSingle();
  if (target?.role === "super_admin" && target.status === "active") {
    if ((await countActiveSupers(supabase)) <= 1) return;
  }

  const { error } = await admin.auth.admin.deleteUser(authUserId);
  if (error) throw new Error(error.message);
  revalidateUsers();
}
