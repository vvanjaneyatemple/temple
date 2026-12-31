import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TranslateBar } from "@/components/admin/translate-bar";
import { resolveDeityImageUrl } from "@/lib/queries/public";
import {
  createDeity,
  deleteDeity,
  removeDeityImage,
  setDeityStatus,
  updateDeity,
  uploadDeityImage,
} from "@/features/deities/actions";

export default async function AdminDeitiesPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: items } = await supabase
    .from("deities")
    .select("*")
    .is("deleted_at", null)
    .order("is_main", { ascending: false })
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#7A1C1C]">Deities</h1>
        <p className="mt-1 text-sm text-[#6B5A4E]">
          Manage the presiding deity and parivara devatas displayed on the homepage and Deities
          page. You can upload, change, or remove deity images below.
        </p>
      </div>

      <form
        action={createDeity}
        className="space-y-4 rounded-2xl border border-[#E5D5C0] bg-white p-5"
      >
        <h2 className="text-base font-bold text-[#2D1A12]">Add Deity</h2>
        <TranslateBar
          pairs={[
            { enName: "name_en", teName: "name_te" },
            { enName: "description_en", teName: "description_te" },
          ]}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Name (Telugu)
            </label>
            <input
              name="name_te"
              placeholder="శ్రీ వీరాంజనేయ స్వామి"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Name (English)
            </label>
            <input
              name="name_en"
              placeholder="Sri Veeranjaneya Swamy"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Description (Telugu)
            </label>
            <textarea
              name="description_te"
              rows={2}
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Description (English)
            </label>
            <textarea
              name="description_en"
              rows={2}
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Upload Photo (JPG / PNG / WebP)
            </label>
            <input
              type="file"
              name="image_file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-1.5 text-sm"
            />
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
                Order
              </label>
              <input
                name="display_order"
                type="number"
                defaultValue={0}
                className="mt-1 w-24 rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 pb-2 text-sm text-[#2D1A12]">
              <input type="checkbox" name="is_main" />
              Presiding deity
            </label>
            <select
              name="status"
              defaultValue="published"
              className="rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#D9531E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b84315]"
        >
          Save Deity
        </button>
      </form>

      <div className="space-y-3">
        {(items ?? []).length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#E5D5C0] bg-white p-6 text-center text-sm text-[#6B5A4E]">
            No custom deities in database yet. Public pages show the built-in temple deity list
            until you add rows here.
          </p>
        ) : (
          (items ?? []).map((item) => {
            const imageUrl = resolveDeityImageUrl(item.image_key);
            return (
              <div
                key={item.id}
                className="space-y-4 rounded-xl border border-[#E5D5C0] bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#E5D5C0] bg-[#FAF6F0]">
                      {imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imageUrl}
                          alt={item.name_en || item.name_te || "Deity"}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-center text-[11px] font-medium text-[#6B5A4E]">
                          No image
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#2D1A12]">
                          {item.name_te || item.name_en}
                        </span>
                        {item.name_en && item.name_te && (
                          <span className="text-xs text-[#6B5A4E]">({item.name_en})</span>
                        )}
                        {item.is_main && (
                          <span className="rounded-full bg-[#D4AF37]/20 px-2 py-0.5 text-[11px] font-semibold text-[#7A1C1C]">
                            Main
                          </span>
                        )}
                        <span className="rounded-full bg-[#FAF6F0] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#6B5A4E]">
                          {item.status}
                        </span>
                      </div>
                      {(item.description_en || item.description_te) && (
                        <p className="mt-1 text-xs text-[#6B5A4E]">
                          {item.description_en || item.description_te}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <form action={setDeityStatus}>
                      <input type="hidden" name="id" value={item.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={item.status === "published" ? "draft" : "published"}
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-[#E5D5C0] px-3 py-1.5 text-xs font-semibold text-[#2D1A12] hover:bg-[#FAF6F0]"
                      >
                        {item.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                    </form>
                    <form action={deleteDeity}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-[#7A1C1C]/30 px-3 py-1.5 text-xs font-semibold text-[#7A1C1C] hover:bg-[#7A1C1C]/5"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </div>

                {/* Change / Remove Deity Image */}
                <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E5D5C0]/70 bg-[#FAF6F0]/60 p-3">
                  <form action={uploadDeityImage} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={item.id} />
                    <input
                      type="file"
                      name="image_file"
                      required
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      className="max-w-xs text-xs text-[#2D1A12]"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#7A1C1C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5c1414]"
                    >
                      {imageUrl ? "Change Image" : "Upload Image"}
                    </button>
                  </form>

                  {imageUrl ? (
                    <form action={removeDeityImage}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        Remove Image
                      </button>
                    </form>
                  ) : null}
                </div>

                <details className="rounded-lg border border-[#E5D5C0]/70 bg-[#FAF6F0]/60 px-3 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-[#7A1C1C]">
                    Edit Deity Details
                  </summary>
                  <form action={updateDeity} className="mt-3 space-y-3">
                    <input type="hidden" name="id" value={item.id} />
                    <TranslateBar
                      pairs={[
                        { enName: "name_en", teName: "name_te" },
                        { enName: "description_en", teName: "description_te" },
                      ]}
                    />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        name="name_te"
                        defaultValue={item.name_te ?? ""}
                        placeholder="Telugu name"
                        className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="name_en"
                        defaultValue={item.name_en ?? ""}
                        placeholder="English name"
                        className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <textarea
                        name="description_te"
                        rows={2}
                        defaultValue={item.description_te ?? ""}
                        placeholder="Description (Telugu)"
                        className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <textarea
                        name="description_en"
                        rows={2}
                        defaultValue={item.description_en ?? ""}
                        placeholder="Description (English)"
                        className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="image_key"
                        defaultValue={item.image_key ?? ""}
                        placeholder="Image path or storage key (leave blank for none)"
                        className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                      />
                      <div className="flex items-center gap-3">
                        <input
                          name="display_order"
                          type="number"
                          defaultValue={item.display_order ?? 0}
                          className="w-20 rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                        />
                        <label className="flex items-center gap-1.5 text-xs text-[#2D1A12]">
                          <input type="checkbox" name="is_main" defaultChecked={Boolean(item.is_main)} />
                          Main deity
                        </label>
                        <select
                          name="status"
                          defaultValue={item.status}
                          className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="rounded-lg bg-[#D9531E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b84315]"
                    >
                      Save Changes
                    </button>
                  </form>
                </details>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
