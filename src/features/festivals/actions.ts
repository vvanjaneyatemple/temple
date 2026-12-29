"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function createFestival(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const name_te = String(formData.get("name_te") ?? "").trim() || null;
  const name_en = String(formData.get("name_en") ?? "").trim() || null;
  const description_te = String(formData.get("description_te") ?? "").trim() || null;
  const description_en = String(formData.get("description_en") ?? "").trim() || null;
  const status = formData.get("status") === "published" ? "published" : "draft";

  if (!name_te && !name_en) {
    throw new Error("Please enter a festival name in Telugu or English.");
  }

  const slug = toSlug(name_en || `festival-${Date.now()}`) || `festival-${Date.now()}`;

  const { error } = await supabase.from("festivals").insert({
    slug,
    name_te,
    name_en,
    description_te,
    description_en,
    status,
    updated_by: ctx.profile.id,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/festivals");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/festivals");
  revalidatePath("/en/festivals");
}

export async function setFestivalStatus(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "draft");
  if (!id || !["draft", "published", "archived"].includes(status)) return;

  const { error } = await supabase
    .from("festivals")
    .update({ status, updated_by: ctx.profile.id })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/festivals");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/festivals");
  revalidatePath("/en/festivals");
}

export async function updateFestival(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const name_te = String(formData.get("name_te") ?? "").trim() || null;
  const name_en = String(formData.get("name_en") ?? "").trim() || null;
  if (!name_te && !name_en) throw new Error("Please enter a festival name.");

  const { error } = await supabase
    .from("festivals")
    .update({
      name_te,
      name_en,
      description_te: String(formData.get("description_te") ?? "").trim() || null,
      description_en: String(formData.get("description_en") ?? "").trim() || null,
      status: formData.get("status") === "published" ? "published" : "draft",
      updated_by: ctx.profile.id,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/festivals");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/festivals");
  revalidatePath("/en/festivals");
}
