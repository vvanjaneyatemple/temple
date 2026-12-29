export const GALLERY_BUCKET = "gallery";

/**
 * Public URL for an object in the Supabase Storage "gallery" bucket.
 * Keys are stored in the database (thumbnail_r2_key / display_r2_key columns),
 * never full URLs, so the bucket can move later without data changes.
 */
export function galleryPublicUrl(key: string | null | undefined): string | null {
  if (!key) return null;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  const path = key.split("/").map(encodeURIComponent).join("/");
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${GALLERY_BUCKET}/${path}`;
}
