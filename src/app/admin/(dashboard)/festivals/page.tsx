import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TranslateBar } from "@/components/admin/translate-bar";
import { createFestival, setFestivalStatus, updateFestival } from "@/features/festivals/actions";

export default async function AdminFestivalsPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: rows } = await supabase
    .from("festivals")
    .select("id, slug, name_te, name_en, description_te, description_en, status")
    .is("deleted_at", null)
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Festivals</h1>
        <p className="mt-1 text-sm text-stone-600">
          Add or publish yearly festivals. Until you add rows here, the website shows your
          8 committee-supplied festivals by default.
        </p>
      </div>

      <form
        action={createFestival}
        className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm"
      >
        <h2 className="font-serif text-xl font-bold text-maroon">Add Festival</h2>
        <TranslateBar
          pairs={[
            { enName: "name_en", teName: "name_te" },
            { enName: "description_en", teName: "description_te" },
          ]}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Name (Telugu)</label>
            <input
              name="name_te"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Name (English)</label>
            <input
              name="name_en"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Occasion / Description (Telugu)</label>
            <textarea
              name="description_te"
              rows={2}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Occasion / Description (English)</label>
            <textarea
              name="description_en"
              rows={2}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <select
            name="status"
            defaultValue="published"
            className="rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <button
            type="submit"
            className="rounded-full bg-maroon px-6 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark"
          >
            Save Festival
          </button>
        </div>
      </form>

      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Saved Festivals</h2>
        {!rows || rows.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No festivals saved in the database yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-sand">
            {rows.map((row) => (
              <li key={row.id} className="space-y-3 py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-stone-900">
                      {row.name_te || row.name_en}
                      {row.name_te && row.name_en ? ` — ${row.name_en}` : ""}
                    </p>
                    <p className="text-sm text-stone-600">{row.description_te || row.description_en}</p>
                  </div>
                  <form action={setFestivalStatus}>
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
                </div>
                <details className="rounded-xl border border-sand bg-ivory px-3 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-maroon">
                    Edit Festival
                  </summary>
                  <form action={updateFestival} className="mt-3 space-y-3">
                    <input type="hidden" name="id" value={row.id} />
                    <TranslateBar
                      pairs={[
                        { enName: "name_en", teName: "name_te" },
                        { enName: "description_en", teName: "description_te" },
                      ]}
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        name="name_te"
                        defaultValue={row.name_te ?? ""}
                        placeholder="Name (Telugu)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="name_en"
                        defaultValue={row.name_en ?? ""}
                        placeholder="Name (English)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="description_te"
                        defaultValue={row.description_te ?? ""}
                        placeholder="Occasion / Description (Telugu)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="description_en"
                        defaultValue={row.description_en ?? ""}
                        placeholder="Occasion / Description (English)"
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <select
                        name="status"
                        defaultValue={row.status}
                        className="rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs"
                      >
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                      </select>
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
