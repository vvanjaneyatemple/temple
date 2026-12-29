"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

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

export async function createDeity(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const name_te = String(formData.get("name_te") ?? "").trim() || null;
  const name_en = String(formData.get("name_en") ?? "").trim() || null;
  if (!name_te && !name_en) throw new Error("Please enter a deity name.");

  const slug = slugify(String(formData.get("slug") ?? "") || name_en || name_te || "deity");
  const { error } = await supabase.from("deities").insert({
    slug,
    name_te,
    name_en,
    description_te: String(formData.get("description_te") ?? "").trim() || null,
    description_en: String(formData.get("description_en") ?? "").trim() || null,
    image_key: String(formData.get("image_key") ?? "").trim() || "/images/hanuman.jpg",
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
      image_key: String(formData.get("image_key") ?? "").trim() || "/images/hanuman.jpg",
      is_main: formData.get("is_main") === "on",
      display_order: Number(formData.get("display_order") ?? 0) || 0,
      status: formData.get("status") === "published" ? "published" : "draft",
      updated_by: ctx.profile.id,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidateDeities();
}
