import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TranslateBar } from "@/components/admin/translate-bar";
import {
  createAnnouncement,
  setAnnouncementStatus,
  softDeleteAnnouncement,
  updateAnnouncement,
} from "@/features/announcements/actions";

export default async function AdminAnnouncementsPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: rows } = await supabase
    .from("announcements")
    .select("id, title_te, title_en, content_te, content_en, start_date, end_date, is_important, status, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(50);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Announcements</h1>
        <p className="mt-1 text-sm text-stone-600">
          Published announcements appear immediately on the public Home and Announcements pages.
        </p>
      </div>

      <form
        action={createAnnouncement}
        className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm"
      >
        <h2 className="font-serif text-xl font-bold text-maroon">Add Announcement</h2>
        <TranslateBar
          pairs={[
            { enName: "title_en", teName: "title_te" },
            { enName: "content_en", teName: "content_te" },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Title (Telugu)</label>
            <input
              name="title_te"
              placeholder="ప్రకటన శీర్షిక"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Title (English)</label>
            <input
              name="title_en"
              placeholder="Announcement title"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Content (Telugu)</label>
            <textarea
              name="content_te"
              rows={3}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Content (English)</label>
            <textarea
              name="content_en"
              rows={3}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-stone-700">Start Date</label>
            <input
              type="date"
              name="start_date"
              defaultValue={today}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">End Date (optional)</label>
            <input
              type="date"
              name="end_date"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Status</label>
            <select
              name="status"
              defaultValue="published"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700">
            <input type="checkbox" name="is_important" className="h-4 w-4 accent-maroon" />
            Mark as important
          </label>
          <button
            type="submit"
            className="rounded-full bg-maroon px-6 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark"
          >
            Save Announcement
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">All Announcements</h2>
        {!rows || rows.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">
            No announcements in the database yet. Add one above to replace the sample notice.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-sand">
            {rows.map((row) => (
              <li key={row.id} className="space-y-3 py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-stone-900">
                        {row.title_te || row.title_en}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.status === "published"
                            ? "bg-green-100 text-green-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {row.status}
                      </span>
                    </div>
                    {row.title_te && row.title_en ? (
                      <p className="text-sm text-stone-600">{row.title_en}</p>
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
                        className="rounded-full border border-maroon/30 px-3 py-1 text-xs font-semibold text-maroon hover:bg-sand"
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
                  <form action={updateAnnouncement} className="mt-3 space-y-3">
                    <input type="hidden" name="id" value={row.id} />
                    <TranslateBar
                      pairs={[
                        { enName: "title_en", teName: "title_te" },
                        { enName: "content_en", teName: "content_te" },
                      ]}
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        name="title_te"
                        defaultValue={row.title_te ?? ""}
                        placeholder="Title (Telugu)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="title_en"
                        defaultValue={row.title_en ?? ""}
                        placeholder="Title (English)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                      <textarea
                        name="content_te"
                        rows={2}
                        defaultValue={row.content_te ?? ""}
                        placeholder="Details (Telugu)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                      <textarea
                        name="content_en"
                        rows={2}
                        defaultValue={row.content_en ?? ""}
                        placeholder="Details (English)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600">
                          Start Date
                        </label>
                        <input
                          type="date"
                          name="start_date"
                          required
                          defaultValue={row.start_date ?? today}
                          className="mt-0.5 w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-stone-600">
                          End Date (optional)
                        </label>
                        <input
                          type="date"
                          name="end_date"
                          defaultValue={row.end_date ?? ""}
                          className="mt-0.5 w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        name="status"
                        defaultValue={row.status}
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
                      <label className="flex items-center gap-1.5 text-xs text-stone-700">
                        <input
                          type="checkbox"
                          name="is_important"
                          defaultChecked={Boolean(row.is_important)}
                        />
                        Pin as important
                      </label>
                      <button
                        type="submit"
                        className="rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-white hover:bg-maroon-dark"
                      >
                        Save Changes
                      </button>
                    </div>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
