import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TranslateBar } from "@/components/admin/translate-bar";
import { saveTempleHistory } from "@/features/history/actions";

export default async function AdminTempleHistoryPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: page } = await supabase
    .from("temple_pages")
    .select("id, title_te, title_en, content_te, content_en, status, updated_at")
    .eq("page_slug", "history")
    .is("deleted_at", null)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Temple History</h1>
        <p className="mt-1 text-sm text-stone-600">
          Add or edit the temple history displayed on the public About page in Telugu and English.
          Separate paragraphs with a blank line.
        </p>
      </div>

      <form
        action={saveTempleHistory}
        className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-bold text-maroon">History Content</h2>
          {page ? (
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                page.status === "published"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-stone-100 text-stone-700"
              }`}
            >
              {page.status}
            </span>
          ) : null}
        </div>

        <TranslateBar
          pairs={[
            { enName: "title_en", teName: "title_te" },
            { enName: "content_en", teName: "content_te" },
          ]}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Heading (Telugu)</label>
            <input
              name="title_te"
              defaultValue={page?.title_te ?? "దేవాలయ చరిత్ర"}
              placeholder="దేవాలయ చరిత్ర"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Heading (English)</label>
            <input
              name="title_en"
              defaultValue={page?.title_en ?? "Temple History"}
              placeholder="Temple History"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">History (Telugu)</label>
            <textarea
              name="content_te"
              rows={10}
              defaultValue={page?.content_te ?? ""}
              placeholder="దేవాలయ స్థాపన మరియు చరిత్ర వివరాలను ఇక్కడ రాయండి..."
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">History (English)</label>
            <textarea
              name="content_en"
              rows={10}
              defaultValue={page?.content_en ?? ""}
              placeholder="Write the temple founding and history here..."
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <select
            name="status"
            defaultValue={page?.status ?? "published"}
            className="rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
          >
            <option value="published">Published (visible on About page)</option>
            <option value="draft">Draft (hidden from public)</option>
          </select>

          <button
            type="submit"
            className="rounded-full bg-maroon px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-maroon-dark"
          >
            Save Temple History
          </button>
        </div>
      </form>
    </div>
  );
}
