import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ChangePassword } from "@/components/admin/change-password";

async function countRows(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  table: "gallery_images" | "gallery_albums" | "announcements" | "youtube_videos",
  statusFilter?: string,
): Promise<number> {
  let query = supabase.from(table).select("id", { count: "exact", head: true });
  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }
  const { count, error } = await query;
  return error ? 0 : (count ?? 0);
}

export default async function AdminDashboardPage() {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [totalImages, publishedImages, totalAlbums, totalAnnouncements, totalVideos] =
    await Promise.all([
      countRows(supabase, "gallery_images"),
      countRows(supabase, "gallery_images", "published"),
      countRows(supabase, "gallery_albums"),
      countRows(supabase, "announcements"),
      countRows(supabase, "youtube_videos"),
    ]);

  const audit =
    ctx.profile.role === "super_admin"
      ? await supabase
          .from("audit_logs")
          .select("action, entity_type, created_at")
          .order("created_at", { ascending: false })
          .limit(5)
      : null;

  const stats = [
    { label: "Total Photographs", value: totalImages },
    { label: "Published Photographs", value: publishedImages },
    { label: "Albums", value: totalAlbums },
    { label: "Announcements", value: totalAnnouncements },
    { label: "YouTube Videos", value: totalVideos },
  ];

  return (
    <div>
      <h1 className="font-serif text-3xl font-bold text-maroon">
        Welcome{ctx.profile.full_name ? `, ${ctx.profile.full_name}` : ""}
      </h1>
      <p className="mt-2 text-stone-600">
        Manage temple website content here. New modules are added step by step.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-sand bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-stone-500">{stat.label}</p>
            <p className="mt-1 font-serif text-3xl font-bold text-maroon">{stat.value}</p>
          </div>
        ))}
      </div>

      {ctx.profile.role === "super_admin" ? (
        <section className="mt-8 rounded-2xl border border-sand bg-white p-6 shadow-sm">
          <h2 className="font-serif text-xl font-bold text-maroon">Recent Activity</h2>
          {audit && !audit.error && audit.data.length > 0 ? (
            <ul className="mt-4 divide-y divide-sand">
              {audit.data.map((row, index) => (
                <li key={index} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span className="text-stone-800">
                    <span className="font-semibold">{row.action}</span> · {row.entity_type}
                  </span>
                  <span className="text-stone-500">
                    {new Intl.DateTimeFormat("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                      timeZone: "Asia/Kolkata",
                    }).format(new Date(row.created_at))}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-stone-500">No activity recorded yet.</p>
          )}
        </section>
      ) : null}

      <div className="mt-8">
        <ChangePassword />
      </div>
    </div>
  );
}
