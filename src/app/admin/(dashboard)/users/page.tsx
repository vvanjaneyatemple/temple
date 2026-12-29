import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { deleteAdminUser, setUserRoleStatus } from "@/features/admin-users/actions";

interface ProfileRow {
  id: string;
  auth_user_id: string;
  full_name: string | null;
  role: string;
  status: string;
}

const selectClass =
  "rounded-lg border border-sand bg-cream px-2.5 py-1.5 text-xs font-semibold text-stone-800";

export default async function AdminUsersPage() {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const admin = createSupabaseAdminClient();

  const [{ data: profileData }, { data: usersData, error: usersError }] = await Promise.all([
    supabase
      .from("admin_profiles")
      .select("id, auth_user_id, full_name, role, status")
      .order("created_at", { ascending: true }),
    admin.auth.admin.listUsers({ perPage: 500 }),
  ]);

  const profiles = (profileData ?? []) as ProfileRow[];
  const authUsers = usersData?.users ?? [];
  const authById = new Map(authUsers.map((u) => [u.id, u]));

  const activeSupers = profiles.filter(
    (p) => p.role === "super_admin" && p.status === "active",
  ).length;

  // listUsers() does not include MFA factors, so check each user directly.
  const mfaByAuthId = new Map<string, boolean>();
  await Promise.all(
    profiles.map(async (p) => {
      const { data } = await admin.auth.admin.getUserById(p.auth_user_id);
      const verified =
        data?.user?.factors?.some((f) => f.status === "verified") ?? false;
      mfaByAuthId.set(p.auth_user_id, verified);
    }),
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Admin Users</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-stone-600">
          There is no public sign-up — only you (Super Admin) can create logins here. Each
          person then signs in at <strong>/admin/login</strong>. Content Admins can manage
          announcements, videos and photo drafts; Super Admins additionally approve photos,
          manage festivals, donations and users, and must use an authenticator app (MFA).
        </p>
      </div>

      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Add a New Admin</h2>
        <p className="mb-4 mt-1 text-sm text-stone-600">
          Create the login below, hand the one-time temporary password to the person privately,
          and ask them to change it after their first login (dashboard home page →
          “Change My Password”).
        </p>
        <CreateUserForm />
      </section>

      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">
          Existing Admins
          <span className="ml-2 text-sm font-normal text-stone-500">
            {activeSupers} active Super Admin{activeSupers === 1 ? "" : "s"} — at least one must
            always remain
          </span>
        </h2>

        {usersError ? (
          <p className="mt-3 text-sm text-red-700">
            Could not load login accounts: {usersError.message}
          </p>
        ) : null}

        {profiles.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No admin profiles found.</p>
        ) : (
          <ul className="mt-4 divide-y divide-sand">
            {profiles.map((profile) => {
              const authUser = authById.get(profile.auth_user_id);
              const mfaOn = mfaByAuthId.get(profile.auth_user_id) ?? false;
              const isYou = profile.id === ctx.profile.id;
              const isLastSuper =
                profile.role === "super_admin" &&
                profile.status === "active" &&
                activeSupers <= 1;

              return (
                <li
                  key={profile.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-4"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900">
                      {profile.full_name || authUser?.email || "Admin"}
                      {isYou ? (
                        <span className="ml-2 rounded-full bg-maroon px-2 py-0.5 text-[10px] font-bold text-white">
                          YOU
                        </span>
                      ) : null}
                      {profile.status === "disabled" ? (
                        <span className="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                          DISABLED
                        </span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 break-all text-xs text-stone-500">
                      {authUser?.email ?? "No login account found"}
                      {authUser?.last_sign_in_at
                        ? ` · Last login ${new Intl.DateTimeFormat("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                            timeZone: "Asia/Kolkata",
                          }).format(new Date(authUser.last_sign_in_at))}`
                        : " · Never logged in"}
                      {profile.role === "super_admin"
                        ? ` · MFA ${mfaOn ? "on" : "not set up yet"}`
                        : ""}
                      {isLastSuper ? " · Last active Super Admin (protected)" : ""}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <form action={setUserRoleStatus} className="flex items-center gap-2">
                      <input type="hidden" name="profile_id" value={profile.id} />
                      <select name="role" defaultValue={profile.role} className={selectClass}>
                        <option value="content_admin">Content Admin</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                      <select name="status" defaultValue={profile.status} className={selectClass}>
                        <option value="active">Active</option>
                        <option value="disabled">Disabled</option>
                      </select>
                      <button
                        type="submit"
                        className="rounded-full border border-maroon/30 px-3 py-1 text-xs font-semibold text-maroon hover:bg-sand"
                      >
                        Save
                      </button>
                    </form>
                    {!isYou && !isLastSuper && authUser ? (
                      <form action={deleteAdminUser}>
                        <input type="hidden" name="auth_user_id" value={profile.auth_user_id} />
                        <button
                          type="submit"
                          className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Remove login
                        </button>
                      </form>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
