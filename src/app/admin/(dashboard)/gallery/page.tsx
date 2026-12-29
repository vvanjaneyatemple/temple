import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { galleryPublicUrl } from "@/lib/storage";
import { GalleryUpload } from "@/components/admin/gallery-upload";
import {
  bulkApprovePending,
  bulkDeleteAlbumImages,
  bulkSubmitDrafts,
  createAlbum,
  createCategory,
  deleteAlbum,
  deleteImage,
  setAlbumCover,
  setAlbumStatus,
  setCategoryStatus,
  setImageStatus,
  updateCaption,
} from "@/features/gallery/actions";

interface CategoryRow {
  id: string;
  slug: string;
  name_te: string | null;
  name_en: string | null;
  status: string;
}

interface AlbumRow {
  id: string;
  slug: string;
  album_name_te: string | null;
  album_name_en: string | null;
  event_date: string | null;
  year: number | null;
  status: string;
  category_id: string;
}

interface ImageRow {
  id: string;
  album_id: string;
  thumbnail_r2_key: string | null;
  display_r2_key: string | null;
  caption_te: string | null;
  caption_en: string | null;
  status: string;
  created_at: string;
}

const inputClass =
  "mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900";
const labelClass = "block text-sm font-medium text-stone-700";
const actionBtn =
  "rounded-full border border-maroon/30 px-3 py-1 text-xs font-semibold text-maroon hover:bg-sand";
const dangerBtn =
  "rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50";
const primaryBtn =
  "rounded-full bg-maroon px-3 py-1 text-xs font-semibold text-white hover:bg-maroon-dark";

function statusBadge(status: string) {
  const styles: Record<string, string> = {
    published: "bg-green-100 text-green-800",
    pending_review: "bg-amber-100 text-amber-800",
    draft: "bg-stone-200 text-stone-700",
    rejected: "bg-red-100 text-red-800",
    archived: "bg-stone-200 text-stone-600",
  };
  return (
    <span
      className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${styles[status] ?? styles.draft}`}
    >
      {status.replace("_", " ")}
    </span>
  );
}

export default async function AdminGalleryPage() {
  const ctx = await requireAdmin();
  const isSuper = ctx.profile.role === "super_admin";
  const supabase = await createSupabaseServerClient();

  const [{ data: categoryData }, { data: albumData }, { data: imageData }, { data: festivalData }] =
    await Promise.all([
      supabase
        .from("gallery_categories")
        .select("id, slug, name_te, name_en, status, deleted_at")
        .is("deleted_at", null)
        .order("display_order", { ascending: true }),
      supabase
        .from("gallery_albums")
        .select("id, slug, album_name_te, album_name_en, event_date, year, status, category_id, deleted_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(100),
      supabase
        .from("gallery_images")
        .select("id, album_id, thumbnail_r2_key, display_r2_key, caption_te, caption_en, status, created_at, deleted_at")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(300),
      supabase
        .from("festivals")
        .select("id, name_te, name_en, status, deleted_at")
        .eq("status", "published")
        .is("deleted_at", null)
        .order("created_at", { ascending: true })
        .limit(50),
    ]);

  const categories = (categoryData ?? []) as CategoryRow[];
  const albums = (albumData ?? []) as AlbumRow[];
  const images = (imageData ?? []) as ImageRow[];
  const festivals = (festivalData ?? []) as Array<{
    id: string;
    name_te: string | null;
    name_en: string | null;
  }>;

  const albumById = new Map(albums.map((a) => [a.id, a]));
  const photoCountByAlbum = new Map<string, number>();
  for (const img of images) {
    photoCountByAlbum.set(img.album_id, (photoCountByAlbum.get(img.album_id) ?? 0) + 1);
  }

  const pending = images.filter((img) => img.status === "pending_review");
  const draftCount = images.filter((img) => img.status === "draft").length;
  const rest = images.filter((img) => img.status !== "pending_review");

  function photoCard(image: ImageRow) {
    const album = albumById.get(image.album_id);
    const thumb = galleryPublicUrl(image.thumbnail_r2_key ?? image.display_r2_key);
    return (
      <article
        key={image.id}
        className="w-full overflow-hidden rounded-2xl border border-sand bg-white shadow-sm"
        style={{ maxWidth: "300px" }}
      >
        {thumb ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumb}
            alt={image.caption_en ?? image.caption_te ?? ""}
            loading="lazy"
            className="h-40 w-full object-cover"
          />
        ) : (
          <div className="flex h-40 items-center justify-center bg-sand text-xs text-stone-500">
            No preview
          </div>
        )}
        <div className="p-3">
          <p className="text-xs font-semibold text-stone-500">
            {album ? album.album_name_en || album.album_name_te : "Album"}
            {statusBadge(image.status)}
          </p>
          <p className="mt-1 line-clamp-2 text-sm text-stone-700">
            {image.caption_en || image.caption_te || "—"}
          </p>
          <p className="mt-1 text-[11px] text-stone-400">
            {new Intl.DateTimeFormat("en-IN", {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone: "Asia/Kolkata",
            }).format(new Date(image.created_at))}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {image.status === "draft" || image.status === "rejected" ? (
              <form action={setImageStatus}>
                <input type="hidden" name="id" value={image.id} />
                <input type="hidden" name="status" value="pending_review" />
                <button type="submit" className={primaryBtn}>
                  Submit for review
                </button>
              </form>
            ) : null}
            {isSuper && image.status === "pending_review" ? (
              <>
                <form action={setImageStatus}>
                  <input type="hidden" name="id" value={image.id} />
                  <input type="hidden" name="status" value="published" />
                  <button type="submit" className={primaryBtn}>
                    Approve &amp; publish
                  </button>
                </form>
                <form action={setImageStatus}>
                  <input type="hidden" name="id" value={image.id} />
                  <input type="hidden" name="status" value="rejected" />
                  <button type="submit" className={dangerBtn}>
                    Reject
                  </button>
                </form>
              </>
            ) : null}
            {isSuper && image.status === "published" ? (
              <>
                <form action={setImageStatus}>
                  <input type="hidden" name="id" value={image.id} />
                  <input type="hidden" name="status" value="draft" />
                  <button type="submit" className={actionBtn}>
                    Unpublish
                  </button>
                </form>
                <form action={setAlbumCover}>
                  <input type="hidden" name="album_id" value={image.album_id} />
                  <input type="hidden" name="image_id" value={image.id} />
                  <button type="submit" className={actionBtn}>
                    Set as album cover
                  </button>
                </form>
              </>
            ) : null}
            {isSuper ? (
              <form action={deleteImage}>
                <input type="hidden" name="id" value={image.id} />
                <button type="submit" className={dangerBtn}>
                  Delete
                </button>
              </form>
            ) : null}
          </div>

          <details className="mt-3">
            <summary className="cursor-pointer text-xs font-semibold text-maroon">
              Edit caption
            </summary>
            <form action={updateCaption} className="mt-2 space-y-2">
              <input type="hidden" name="id" value={image.id} />
              <input
                name="caption_te"
                defaultValue={image.caption_te ?? ""}
                placeholder="Caption (Telugu)"
                className="w-full rounded-lg border border-sand bg-cream px-2.5 py-1.5 text-sm"
              />
              <input
                name="caption_en"
                defaultValue={image.caption_en ?? ""}
                placeholder="Caption (English)"
                className="w-full rounded-lg border border-sand bg-cream px-2.5 py-1.5 text-sm"
              />
              <button type="submit" className={actionBtn}>
                Save caption
              </button>
            </form>
          </details>
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Photo Gallery</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-stone-600">
          Workflow: upload photos to an album (saved as <strong>draft</strong>) → submit for
          review → a Super Admin approves to publish. The album itself must also be published
          for photos to appear on the public gallery. You are signed in as{" "}
          <strong>{isSuper ? "Super Admin" : "Content Admin"}</strong>.
        </p>
      </div>

      {/* Upload */}
      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Upload Photos</h2>
        <p className="mb-4 mt-1 text-sm text-stone-600">
          Bulk upload: duplicates are detected by photo fingerprint, big photos are converted
          to small WebP copies in this browser, then saved as drafts.
        </p>
        <GalleryUpload
          albums={albums.map((a) => ({
            id: a.id,
            label: `${a.album_name_en || a.album_name_te || "Album"} (${a.status})`,
          }))}
        />
      </section>

      {/* Approval queue */}
      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-maroon">
            Approval Queue
            {pending.length > 0 ? (
              <span className="ml-2 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                {pending.length} waiting
              </span>
            ) : null}
          </h2>
          {isSuper && pending.length > 0 ? (
            <form action={bulkApprovePending}>
              <button
                type="submit"
                className="rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-maroon-dark"
              >
                Approve &amp; publish all ({pending.length})
              </button>
            </form>
          ) : null}
        </div>
        {!isSuper ? (
          <p className="mt-2 text-sm text-stone-500">
            Submitted photos wait here for a Super Admin to approve. Submitted photos need a
            Super Admin — your uploads stay as drafts until then.
          </p>
        ) : null}
        {pending.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No photos waiting for review.</p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-4">{pending.map(photoCard)}</div>
        )}
      </section>

      {/* All other photos */}
      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold text-maroon">All Photos</h2>
          {draftCount > 0 ? (
            <form action={bulkSubmitDrafts}>
              <button
                type="submit"
                className="rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-maroon-dark"
              >
                Submit all drafts for review ({draftCount})
              </button>
            </form>
          ) : null}
        </div>
        {rest.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No other photos yet — upload some above.</p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-4">{rest.map(photoCard)}</div>
        )}
      </section>

      {/* Albums */}
      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Albums</h2>

        <form action={createAlbum} className="mt-4 space-y-4 border-b border-sand pb-6">
          <h3 className="text-sm font-bold text-stone-800">Create album</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className={labelClass}>Category *</label>
              <select name="category_id" required className={inputClass} defaultValue="">
                <option value="" disabled>
                  Choose category
                </option>
                {categories
                  .filter((c) => c.status === "published")
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name_en || c.name_te}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Album name (English)</label>
              <input name="album_name_en" className={inputClass} placeholder="e.g. Hanuman Jayanti 2026" />
            </div>
            <div>
              <label className={labelClass}>Album name (Telugu)</label>
              <input name="album_name_te" className={inputClass} />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className={labelClass}>Link slug (optional)</label>
              <input name="slug" className={inputClass} placeholder="Auto from English name" />
            </div>
            <div>
              <label className={labelClass}>Event date</label>
              <input type="date" name="event_date" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Link to festival (optional)</label>
              <select name="festival_id" className={inputClass} defaultValue="">
                <option value="">— None —</option>
                {festivals.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name_en || f.name_te}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass}>Description (English)</label>
              <input name="description_en" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description (Telugu)</label>
              <input name="description_te" className={inputClass} />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select name="status" defaultValue="draft" className="rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm">
              <option value="draft">Draft</option>
              {isSuper ? <option value="published">Published</option> : null}
            </select>
            <button
              type="submit"
              className="rounded-full bg-maroon px-6 py-2 text-sm font-semibold text-white hover:bg-maroon-dark"
            >
              Create Album
            </button>
          </div>
        </form>

        {albums.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">No albums yet. Create your first album above.</p>
        ) : (
          <ul className="mt-2 divide-y divide-sand">
            {albums.map((album) => {
              const category = categories.find((c) => c.id === album.category_id);
              return (
                <li key={album.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900">
                      {album.album_name_en || album.album_name_te}
                      {statusBadge(album.status)}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {category ? category.name_en || category.name_te : ""} · {album.slug} ·{" "}
                      {album.event_date ?? album.year ?? "no date"} ·{" "}
                      {photoCountByAlbum.get(album.id) ?? 0} photos
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {album.status === "published" ? (
                      <a
                        href={`/te/gallery/${album.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className={actionBtn}
                      >
                        View public
                      </a>
                    ) : null}
                    {isSuper ? (
                      <>
                        <form action={setAlbumStatus}>
                          <input type="hidden" name="id" value={album.id} />
                          <input
                            type="hidden"
                            name="status"
                            value={album.status === "published" ? "draft" : "published"}
                          />
                          <button type="submit" className={actionBtn}>
                            {album.status === "published" ? "Unpublish" : "Publish"}
                          </button>
                        </form>
                        <form action={deleteAlbum}>
                          <input type="hidden" name="id" value={album.id} />
                          <button type="submit" className={dangerBtn}>
                            Delete album
                          </button>
                        </form>
                        {(photoCountByAlbum.get(album.id) ?? 0) > 0 ? (
                          <form action={bulkDeleteAlbumImages}>
                            <input type="hidden" name="album_id" value={album.id} />
                            <button type="submit" className={dangerBtn}>
                              Delete all photos ({photoCountByAlbum.get(album.id)})
                            </button>
                          </form>
                        ) : null}
                      </>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Categories */}
      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Categories</h2>
        {isSuper ? (
          <form action={createCategory} className="mt-4 grid gap-4 border-b border-sand pb-6 md:grid-cols-4">
            <div>
              <label className={labelClass}>Name (English) *</label>
              <input name="name_en" required className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Name (Telugu)</label>
              <input name="name_te" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Slug (optional)</label>
              <input name="slug" className={inputClass} placeholder="auto" />
            </div>
            <div className="flex items-end gap-2">
              <select name="status" defaultValue="published" className="rounded-xl border border-sand bg-cream px-3 py-2 text-sm">
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
              <button
                type="submit"
                className="rounded-full bg-maroon px-5 py-2 text-sm font-semibold text-white hover:bg-maroon-dark"
              >
                Add Category
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-2 text-sm text-stone-500">Categories are managed by Super Admins.</p>
        )}

        <ul className="mt-2 divide-y divide-sand">
          {categories.map((category) => (
            <li key={category.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <p className="text-sm font-semibold text-stone-900">
                {category.name_en || category.name_te}
                {statusBadge(category.status)}
                <span className="ml-2 text-xs font-normal text-stone-400">{category.slug}</span>
              </p>
              {isSuper ? (
                <form action={setCategoryStatus}>
                  <input type="hidden" name="id" value={category.id} />
                  <input
                    type="hidden"
                    name="status"
                    value={category.status === "published" ? "draft" : "published"}
                  />
                  <button type="submit" className={actionBtn}>
                    {category.status === "published" ? "Unpublish" : "Publish"}
                  </button>
                </form>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
