import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTodayIstDateString } from "@/lib/panchangam";
import { AnnouncementForm } from "@/components/admin/announcement-form";
import {
  createAnnouncementWithState,
  setAnnouncementStatus,
  softDeleteAnnouncement,
  updateAnnouncementWithState,
} from "@/features/announcements/actions";

export default async function AdminAnnouncementsPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: rows } = await supabase
    .from("announcements")
    .select(
      "id, title_te, title_en, content_te, content_en, start_date, end_date, is_important, status, created_at",
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(50);

  const today = getTodayIstDateString();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Announcements</h1>
        <p className="mt-1 text-sm text-stone-600">
          Published announcements appear immediately on the public Home and Announcements pages.
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Add Announcement</h2>
        <AnnouncementForm action={createAnnouncementWithState} today={today} mode="create" />
      </section>

      <section className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">All Announcements</h2>
        {!rows || rows.length === 0 ? (
          <p className="text-sm text-stone-500">No announcements yet.</p>
        ) : (
          <ul className="divide-y divide-sand">
            {rows.map((row) => (
              <li key={row.id} className="space-y-3 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-serif text-base font-bold text-stone-900">
                        {row.title_te || row.title_en}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.status === "published"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-700"
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    {row.title_en && row.title_te ? (
                      <p className="text-xs text-stone-600">{row.title_en}</p>
                    ) : null}
                    <p className="mt-1 text-xs text-stone-500">
                      {row.start_date}
                      {row.end_date ? ` → ${row.end_date}` : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <form action={setAnnouncementStatus}>
                      <input type="hidden" name="id" value={row.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={row.status === "published" ? "draft" : "published"}
                      />
                      <button
                        type="submit"
                        className="rounded-full border border-sand px-3 py-1 text-xs font-semibold text-maroon hover:bg-sand"
                      >
                        {row.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                    </form>
                    <form action={softDeleteAnnouncement}>
                      <input type="hidden" name="id" value={row.id} />
                      <button
                        type="submit"
                        className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </div>

                <details className="rounded-xl border border-sand bg-ivory px-3 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-maroon">
                    Edit Announcement
                  </summary>
                  <div className="mt-3">
                    <AnnouncementForm
                      action={updateAnnouncementWithState}
                      today={today}
                      mode="edit"
                      initial={row}
                    />
                  </div>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
