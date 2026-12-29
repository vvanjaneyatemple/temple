import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AdminRole = "super_admin" | "content_admin";

export interface AdminProfile {
  id: string;
  auth_user_id: string;
  full_name: string | null;
  role: AdminRole;
  status: "active" | "disabled";
}

export interface AdminContext {
  userId: string;
  email: string | undefined;
  profile: AdminProfile;
  aalLevel: string;
}

export async function getAdminContext(): Promise<AdminContext | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("admin_profiles")
    .select("id, auth_user_id, full_name, role, status")
    .eq("auth_user_id", user.id)
    .maybeSingle<AdminProfile>();
  if (!profile || profile.status !== "active") return null;

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();

  return {
    userId: user.id,
    email: user.email,
    profile,
    aalLevel: aal?.currentLevel ?? "aal1",
  };
}

/** For protected admin pages: must be logged in with an admin profile. */
export async function requireAdmin(): Promise<AdminContext> {
  const ctx = await getAdminContext();
  if (!ctx) redirect("/admin/login");
  if (ctx.profile.role === "super_admin" && ctx.aalLevel !== "aal2") {
    redirect("/admin/mfa");
  }
  return ctx;
}

/** For Super-Admin-only pages. */
export async function requireSuperAdmin(): Promise<AdminContext> {
  const ctx = await requireAdmin();
  if (ctx.profile.role !== "super_admin") redirect("/admin");
  return ctx;
}
