"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { GALLERY_BUCKET } from "@/lib/storage";

function revalidateGallery(albumSlug?: string | null) {
  for (const path of [
    "/admin/gallery",
    "/admin",
    "/te/gallery",
    "/en/gallery",
    "/te",
    "/en",
  ]) {
    revalidatePath(path);
  }
  if (albumSlug) {
    revalidatePath(`/te/gallery/${albumSlug}`);
    revalidatePath(`/en/gallery/${albumSlug}`);
  }
}

function slugify(value: string): string {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "album";
}

async function uniqueAlbumSlug(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  base: string,
): Promise<string> {
  let candidate = base;
  for (let n = 2; n <= 50; n += 1) {
    const { data } = await supabase
      .from("gallery_albums")
      .select("id")
      .eq("slug", candidate)
      .is("deleted_at", null)
      .maybeSingle();
    if (!data) return candidate;
    candidate = `${base}-${n}`;
  }
  return `${base}-${Date.now()}`;
}

function optionalText(value: FormDataEntryValue | null): string | null {
  const text = String(value ?? "").trim();
  return text || null;
}

// ---------------------------------------------------------------- categories

export async function createCategory(formData: FormData) {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const name_te = optionalText(formData.get("name_te"));
  const name_en = optionalText(formData.get("name_en"));
  if (!name_te && !name_en) throw new Error("Please give the category a name.");

  const slugInput = optionalText(formData.get("slug"));
  const slug = slugify(slugInput ?? name_en ?? name_te ?? "category");
  const status = formData.get("status") === "published" ? "published" : "draft";

  const { error } = await supabase.from("gallery_categories").insert({
    slug,
    name_te,
    name_en,
    display_order: Number(formData.get("display_order") ?? 0) || 0,
    status,
  });
  if (error) {
    throw new Error(
      error.message.includes("uq_gallery_categories_slug") || error.message.includes("duplicate")
        ? "A category with this slug already exists."
        : error.message,
    );
  }
  revalidateGallery();
}

export async function setCategoryStatus(formData: FormData) {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["draft", "published", "archived"].includes(status)) return;
  const { error } = await supabase
    .from("gallery_categories")
    .update({ status })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

// ------------------------------------------------------------------- albums

export async function createAlbum(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const category_id = String(formData.get("category_id") ?? "");
  if (!category_id) throw new Error("Please choose a category.");

  const album_name_te = optionalText(formData.get("album_name_te"));
  const album_name_en = optionalText(formData.get("album_name_en"));
  if (!album_name_te && !album_name_en) throw new Error("Please give the album a name.");

  const slugBase = slugify(
    optionalText(formData.get("slug")) ?? album_name_en ?? album_name_te ?? "album",
  );
  const slug = await uniqueAlbumSlug(supabase, slugBase);

  const event_date = optionalText(formData.get("event_date"));
  const yearRaw = Number(formData.get("year") ?? "");
  const year = Number.isFinite(yearRaw) && yearRaw > 0
    ? Math.trunc(yearRaw)
    : event_date
      ? Number(event_date.slice(0, 4)) || null
      : null;

  const festival_id = optionalText(formData.get("festival_id"));

  // Only a Super Admin may publish an album (DB trigger enforces this too).
  const requestedStatus = String(formData.get("status") ?? "draft");
  const status =
    requestedStatus === "published" && ctx.profile.role === "super_admin"
      ? "published"
      : "draft";

  const { error } = await supabase.from("gallery_albums").insert({
    category_id,
    festival_id,
    slug,
    album_name_te,
    album_name_en,
    description_te: optionalText(formData.get("description_te")),
    description_en: optionalText(formData.get("description_en")),
    event_date,
    year,
    status,
    updated_by: ctx.profile.id,
  });
  if (error) throw new Error(error.message);
  revalidateGallery(slug);
}

export async function setAlbumStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["draft", "published", "archived"].includes(status)) return;
  if (status === "published") await requireSuperAdmin();
  else await requireAdmin();

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("gallery_albums")
    .update({ status })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

export async function deleteAlbum(formData: FormData) {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const storage = createSupabaseAdminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const now = new Date().toISOString();

  // Remove WebP files from Supabase Storage to free space.
  const { data: imgs } = await supabase
    .from("gallery_images")
    .select("thumbnail_r2_key, display_r2_key")
    .eq("album_id", id);
  const keys = (imgs ?? [])
    .flatMap((img) => [img.thumbnail_r2_key, img.display_r2_key])
    .filter((k): k is string => Boolean(k));
  if (keys.length > 0) {
    await storage.storage.from(GALLERY_BUCKET).remove(keys);
  }

  // Soft-delete the album's photos so they don't linger in Admin "All Photos".
  await supabase
    .from("gallery_images")
    .update({ deleted_at: now, status: "draft" })
    .eq("album_id", id)
    .is("deleted_at", null);

  const { error } = await supabase
    .from("gallery_albums")
    .update({ deleted_at: now, status: "draft" })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

export async function setAlbumCover(formData: FormData) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const album_id = String(formData.get("album_id") ?? "");
  const image_id = String(formData.get("image_id") ?? "");
  if (!album_id || !image_id) return;
  const { error } = await supabase
    .from("gallery_albums")
    .update({ cover_image_id: image_id })
    .eq("id", album_id);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

// ------------------------------------------------------------------- images

export interface DuplicateCheckResult {
  exists: boolean;
  deleted: boolean;
  imageId: string | null;
  albumId: string | null;
  status: string | null;
}

export async function checkImageHash(hash: string): Promise<DuplicateCheckResult> {
  await requireAdmin();
  const empty: DuplicateCheckResult = {
    exists: false,
    deleted: false,
    imageId: null,
    albumId: null,
    status: null,
  };
  if (!/^[a-f0-9]{64}$/.test(hash)) return empty;

  const supabase = await createSupabaseServerClient();
  const { data: source } = await supabase
    .from("gallery_image_sources")
    .select("image_id")
    .eq("image_hash", hash)
    .maybeSingle();
  if (!source) return empty;

  const { data: image } = await supabase
    .from("gallery_images")
    .select("id, album_id, status, deleted_at")
    .eq("id", source.image_id)
    .maybeSingle();
  if (!image) return empty;

  return {
    exists: true,
    deleted: Boolean(image.deleted_at),
    imageId: image.id,
    albumId: image.album_id,
    status: image.status,
  };
}

export async function restoreImage(imageId: string) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("gallery_images")
    .update({ deleted_at: null, status: "draft" })
    .eq("id", imageId);
  if (error) throw new Error(error.message);
  await supabase
    .from("gallery_image_sources")
    .update({ upload_state: "ready", last_error: null })
    .eq("image_id", imageId);
  revalidateGallery();
}

const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"]);

/**
 * Upload one already-converted photo (browser made 400px + 1600px WebP).
 * Files go to Supabase Storage with the privileged server client (this action
 * is admin-checked first); database rows go through the admin's own session
 * so RLS and audit triggers apply as usual.
 */
export async function uploadPhoto(formData: FormData): Promise<{ id: string }> {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const storage = createSupabaseAdminClient();

  const album_id = String(formData.get("album_id") ?? "");
  const hash = String(formData.get("hash") ?? "").toLowerCase();
  const displayFile = formData.get("display_file");
  const thumbFile = formData.get("thumb_file");
  if (!album_id) throw new Error("Please choose an album first.");
  if (!/^[a-f0-9]{64}$/.test(hash)) throw new Error("Photo fingerprint is invalid.");
  if (!(displayFile instanceof File) || displayFile.size === 0) {
    throw new Error("Converted display photo is missing.");
  }
  if (!(thumbFile instanceof File) || thumbFile.size === 0) {
    throw new Error("Converted thumbnail is missing.");
  }

  const duplicate = await checkImageHash(hash);
  if (duplicate.exists && !duplicate.deleted) {
    throw new Error("This photo already exists in the gallery.");
  }
  if (duplicate.exists && duplicate.deleted && duplicate.imageId) {
    await restoreImage(duplicate.imageId);
    throw new Error("This photo existed before and has been restored as a draft.");
  }

  const { data: album } = await supabase
    .from("gallery_albums")
    .select("id, slug")
    .eq("id", album_id)
    .is("deleted_at", null)
    .maybeSingle();
  if (!album) throw new Error("Album not found.");

  const imageId = crypto.randomUUID();
  const displayKey = `${album_id}/${imageId}-display.webp`;
  const thumbKey = `${album_id}/${imageId}-thumb.webp`;

  const displayBytes = new Uint8Array(await displayFile.arrayBuffer());
  const thumbBytes = new Uint8Array(await thumbFile.arrayBuffer());

  const { error: displayError } = await storage.storage
    .from(GALLERY_BUCKET)
    .upload(displayKey, displayBytes, { contentType: "image/webp", upsert: false });
  if (displayError) throw new Error(`Photo upload failed: ${displayError.message}`);

  const { error: thumbError } = await storage.storage
    .from(GALLERY_BUCKET)
    .upload(thumbKey, thumbBytes, { contentType: "image/webp", upsert: false });
  if (thumbError) {
    await storage.storage.from(GALLERY_BUCKET).remove([displayKey]);
    throw new Error(`Thumbnail upload failed: ${thumbError.message}`);
  }

  const { data: last } = await supabase
    .from("gallery_images")
    .select("display_order")
    .eq("album_id", album_id)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const display_order = (last?.display_order ?? -1) + 1;

  const mimeRaw = String(formData.get("mime_type") ?? "image/jpeg");
  const width = Number(formData.get("width") ?? 0) || null;
  const height = Number(formData.get("height") ?? 0) || null;
  const fileSize = Number(formData.get("file_size") ?? 0) || null;

  const { error: insertError } = await supabase.from("gallery_images").insert({
    id: imageId,
    album_id,
    thumbnail_r2_key: thumbKey,
    display_r2_key: displayKey,
    caption_te: optionalText(formData.get("caption_te")),
    caption_en: optionalText(formData.get("caption_en")),
    image_width: width,
    image_height: height,
    display_order,
    status: "draft",
  });

  if (insertError) {
    await storage.storage.from(GALLERY_BUCKET).remove([displayKey, thumbKey]);
    throw new Error(insertError.message);
  }

  const { error: sourceError } = await supabase.from("gallery_image_sources").insert({
    image_id: imageId,
    original_filename: optionalText(formData.get("filename"))?.slice(0, 255) ?? null,
    image_hash: hash,
    file_size: fileSize,
    mime_type: ALLOWED_MIME.has(mimeRaw) ? mimeRaw : "image/jpeg",
    upload_state: "ready",
  });

  if (sourceError) {
    await storage.storage.from(GALLERY_BUCKET).remove([displayKey, thumbKey]);
    await createSupabaseAdminClient()
      .from("gallery_images")
      .delete()
      .eq("id", imageId);
    throw new Error(sourceError.message);
  }

  void ctx;
  revalidateGallery(album.slug);
  return { id: imageId };
}

const IMAGE_STATUSES = ["draft", "pending_review", "published", "rejected"] as const;
type ImageStatus = (typeof IMAGE_STATUSES)[number];

export async function setImageStatus(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") as ImageStatus;
  if (!id || !IMAGE_STATUSES.includes(status)) return;

  const supabase = await createSupabaseServerClient();
  const { data: current } = await supabase
    .from("gallery_images")
    .select("status")
    .eq("id", id)
    .maybeSingle();

  // Approving, rejecting, publishing or unpublishing is Super Admin work.
  if (status === "published" || status === "rejected" || current?.status === "published") {
    await requireSuperAdmin();
  } else {
    await requireAdmin();
  }

  const { error } = await supabase
    .from("gallery_images")
    .update({ status })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

export async function updateCaption(formData: FormData) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const { error } = await supabase
    .from("gallery_images")
    .update({
      caption_te: optionalText(formData.get("caption_te")),
      caption_en: optionalText(formData.get("caption_en")),
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

export async function deleteImage(formData: FormData) {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const storage = createSupabaseAdminClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const { data: img } = await supabase
    .from("gallery_images")
    .select("thumbnail_r2_key, display_r2_key")
    .eq("id", id)
    .maybeSingle();
  const keys = [img?.thumbnail_r2_key, img?.display_r2_key].filter((k): k is string => Boolean(k));
  if (keys.length > 0) {
    await storage.storage.from(GALLERY_BUCKET).remove(keys);
  }

  const { error } = await supabase
    .from("gallery_images")
    .update({ deleted_at: new Date().toISOString(), status: "draft" })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

export async function bulkSubmitDrafts() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("gallery_images")
    .update({ status: "pending_review" })
    .eq("status", "draft")
    .is("deleted_at", null);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

export async function bulkApprovePending() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("gallery_images")
    .update({ status: "published" })
    .eq("status", "pending_review")
    .is("deleted_at", null);
  if (error) throw new Error(error.message);
  revalidateGallery();
}

export async function bulkDeleteAlbumImages(formData: FormData) {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const storage = createSupabaseAdminClient();
  const album_id = String(formData.get("album_id") ?? "");
  if (!album_id) return;

  const { data: imgs } = await supabase
    .from("gallery_images")
    .select("thumbnail_r2_key, display_r2_key")
    .eq("album_id", album_id)
    .is("deleted_at", null);
  const keys = (imgs ?? [])
    .flatMap((img) => [img.thumbnail_r2_key, img.display_r2_key])
    .filter((k): k is string => Boolean(k));
  if (keys.length > 0) {
    await storage.storage.from(GALLERY_BUCKET).remove(keys);
  }

  const { error } = await supabase
    .from("gallery_images")
    .update({ deleted_at: new Date().toISOString(), status: "draft" })
    .eq("album_id", album_id)
    .is("deleted_at", null);
  if (error) throw new Error(error.message);
  revalidateGallery();
}
