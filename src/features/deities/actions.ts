"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { GALLERY_BUCKET } from "@/lib/storage";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

function revalidateDeities() {
  for (const path of ["/admin/deities", "/admin", "/te", "/en", "/te/deities", "/en/deities"]) {
    revalidatePath(path);
  }
}

function slugify(value: string): string {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "deity"
  );
}

function isStorageKey(key: string | null | undefined): key is string {
  return Boolean(key && !key.startsWith("/") && !key.startsWith("http://") && !key.startsWith("https://"));
}

async function uploadImageFile(deitySlug: string, file: File): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Please upload a JPG, PNG, WebP, or AVIF image.");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image must be smaller than 10 MB.");
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : file.type === "image/avif" ? "avif" : "jpg";
  const storageKey = `deities/${deitySlug}-${Date.now()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const admin = createSupabaseAdminClient();
  const { error } = await admin.storage.from(GALLERY_BUCKET).upload(storageKey, buffer, {
    contentType: file.type,
    upsert: true,
  });
  if (error) throw new Error(error.message);

  return storageKey;
}

export async function createDeity(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const name_te = String(formData.get("name_te") ?? "").trim() || null;
  const name_en = String(formData.get("name_en") ?? "").trim() || null;
  if (!name_te && !name_en) throw new Error("Please enter a deity name.");

  const slug = slugify(String(formData.get("slug") ?? "") || name_en || name_te || "deity");
  let image_key: string | null = String(formData.get("image_key") ?? "").trim() || null;

  const file = formData.get("image_file");
  if (file instanceof File && file.size > 0) {
    image_key = await uploadImageFile(slug, file);
  }

  const { error } = await supabase.from("deities").insert({
    slug,
    name_te,
    name_en,
    description_te: String(formData.get("description_te") ?? "").trim() || null,
    description_en: String(formData.get("description_en") ?? "").trim() || null,
    image_key,
    is_main: formData.get("is_main") === "on",
    display_order: Number(formData.get("display_order") ?? 0) || 0,
    status: formData.get("status") === "published" ? "published" : "draft",
    updated_by: ctx.profile.id,
  });
  if (error) throw new Error(error.message);
  revalidateDeities();
}

export async function setDeityStatus(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["draft", "published", "archived"].includes(status)) return;
  const { error } = await supabase
    .from("deities")
    .update({ status, updated_by: ctx.profile.id })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateDeities();
}

export async function deleteDeity(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const { error } = await supabase
    .from("deities")
    .update({ deleted_at: new Date().toISOString(), status: "draft", updated_by: ctx.profile.id })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateDeities();
}

export async function updateDeity(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const name_te = String(formData.get("name_te") ?? "").trim() || null;
  const name_en = String(formData.get("name_en") ?? "").trim() || null;
  if (!name_te && !name_en) throw new Error("Please enter a deity name.");

  const { error } = await supabase
    .from("deities")
    .update({
      name_te,
      name_en,
      description_te: String(formData.get("description_te") ?? "").trim() || null,
      description_en: String(formData.get("description_en") ?? "").trim() || null,
      image_key: String(formData.get("image_key") ?? "").trim() || null,
      is_main: formData.get("is_main") === "on",
      display_order: Number(formData.get("display_order") ?? 0) || 0,
      status: formData.get("status") === "published" ? "published" : "draft",
      updated_by: ctx.profile.id,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateDeities();
}

export async function uploadDeityImage(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "").trim();
  const file = formData.get("image_file");
  if (!id || !(file instanceof File) || file.size === 0) {
    throw new Error("Please choose an image file to upload.");
  }

  const { data: existing } = await supabase
    .from("deities")
    .select("slug, image_key")
    .eq("id", id)
    .maybeSingle();

  const storageKey = await uploadImageFile(existing?.slug || id, file);

  const { error } = await supabase
    .from("deities")
    .update({ image_key: storageKey, updated_by: ctx.profile.id })
    .eq("id", id);
  if (error) throw new Error(error.message);

  // Clean up previous uploaded image from storage if applicable
  if (isStorageKey(existing?.image_key)) {
    const admin = createSupabaseAdminClient();
    await admin.storage.from(GALLERY_BUCKET).remove([existing.image_key]).catch(() => {});
  }

  revalidateDeities();
}

export async function removeDeityImage(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  const { data: existing } = await supabase
    .from("deities")
    .select("image_key")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase
    .from("deities")
    .update({ image_key: null, updated_by: ctx.profile.id })
    .eq("id", id);
  if (error) throw new Error(error.message);

  if (isStorageKey(existing?.image_key)) {
    const admin = createSupabaseAdminClient();
    await admin.storage.from(GALLERY_BUCKET).remove([existing.image_key]).catch(() => {});
  }

  revalidateDeities();
}
