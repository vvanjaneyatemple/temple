"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function createAnnouncement(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const title_te = String(formData.get("title_te") ?? "").trim() || null;
  const title_en = String(formData.get("title_en") ?? "").trim() || null;
  const content_te = String(formData.get("content_te") ?? "").trim() || null;
  const content_en = String(formData.get("content_en") ?? "").trim() || null;
  const start_date = String(formData.get("start_date") ?? "").trim() || new Date().toISOString().slice(0, 10);
  const end_date = String(formData.get("end_date") ?? "").trim() || null;
  const is_important = formData.get("is_important") === "on";
  const status = formData.get("status") === "published" ? "published" : "draft";

  if (!title_te && !title_en) {
    throw new Error("Please enter a title in Telugu or English.");
  }

  const { error } = await supabase.from("announcements").insert({
    title_te,
    title_en,
    content_te,
    content_en,
    start_date,
    end_date,
    is_important,
    status,
    updated_by: ctx.profile.id,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/announcements");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/announcements");
  revalidatePath("/en/announcements");
}

export async function setAnnouncementStatus(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "draft");
  if (!id || !["draft", "published", "archived"].includes(status)) return;

  const { error } = await supabase
    .from("announcements")
    .update({ status, updated_by: ctx.profile.id })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/announcements");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/announcements");
  revalidatePath("/en/announcements");
}

export async function softDeleteAnnouncement(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const { error } = await supabase
    .from("announcements")
    .update({ deleted_at: new Date().toISOString(), updated_by: ctx.profile.id })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/announcements");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/announcements");
  revalidatePath("/en/announcements");
}

export async function updateAnnouncement(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const title_te = String(formData.get("title_te") ?? "").trim() || null;
  const title_en = String(formData.get("title_en") ?? "").trim() || null;
  const content_te = String(formData.get("content_te") ?? "").trim() || null;
  const content_en = String(formData.get("content_en") ?? "").trim() || null;
  const rawStartDate = String(formData.get("start_date") ?? "").trim();
  const rawEndDate = String(formData.get("end_date") ?? "").trim() || null;
  if (!title_te && !title_en) throw new Error("Please enter a title.");

  const updatePayload: Record<string, unknown> = {
    title_te,
    title_en,
    content_te,
    content_en,
    end_date: rawStartDate && rawEndDate && rawEndDate < rawStartDate ? rawStartDate : rawEndDate,
    status: formData.get("status") === "published" ? "published" : "draft",
    is_important: formData.get("is_important") === "on",
    updated_by: ctx.profile.id,
  };
  if (rawStartDate) {
    updatePayload.start_date = rawStartDate;
  }

  const { error } = await supabase
    .from("announcements")
    .update(updatePayload)
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath("/admin");
  revalidatePath("/admin/announcements");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/announcements");
  revalidatePath("/en/announcements");
}
