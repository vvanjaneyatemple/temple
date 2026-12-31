"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTodayIstDateString } from "@/lib/panchangam";
import type { AnnouncementFormState } from "@/components/admin/announcement-form";

function validateDates(startDate: string, endDate: string | null): string | null {
  const today = getTodayIstDateString();
  if (!startDate) return "Please choose a Start Date.";
  if (startDate < today && (!endDate || endDate < today)) {
    return `Date cannot be in the past (${startDate} is before today ${today}). Choose today or a future date.`;
  }
  if (endDate && endDate < startDate) {
    return "End Date cannot be earlier than Start Date.";
  }
  return null;
}

export async function createAnnouncementWithState(
  _prevState: AnnouncementFormState,
  formData: FormData,
): Promise<AnnouncementFormState> {
  try {
    const ctx = await requireAdmin();
    const supabase = await createSupabaseServerClient();

    const title_te = String(formData.get("title_te") ?? "").trim() || null;
    const title_en = String(formData.get("title_en") ?? "").trim() || null;
    const content_te = String(formData.get("content_te") ?? "").trim() || null;
    const content_en = String(formData.get("content_en") ?? "").trim() || null;
    const start_date = String(formData.get("start_date") ?? "").trim();
    const end_date = String(formData.get("end_date") ?? "").trim() || null;
    const is_important = formData.get("is_important") === "on";
    const status = formData.get("status") === "published" ? "published" : "draft";

    if (!title_te && !title_en) {
      return { error: "Please enter a title in Telugu or English." };
    }
    const dateError = validateDates(start_date, end_date);
    if (dateError) return { error: dateError };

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

    if (error) return { error: error.message };

    revalidatePath("/admin");
    revalidatePath("/admin/announcements");
    revalidatePath("/te");
    revalidatePath("/en");
    revalidatePath("/te/announcements");
    revalidatePath("/en/announcements");
    return { ok: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to save announcement." };
  }
}

export async function updateAnnouncementWithState(
  _prevState: AnnouncementFormState,
  formData: FormData,
): Promise<AnnouncementFormState> {
  try {
    const ctx = await requireAdmin();
    const supabase = await createSupabaseServerClient();

    const id = String(formData.get("id") ?? "");
    if (!id) return { error: "Missing announcement ID." };

    const title_te = String(formData.get("title_te") ?? "").trim() || null;
    const title_en = String(formData.get("title_en") ?? "").trim() || null;
    const content_te = String(formData.get("content_te") ?? "").trim() || null;
    const content_en = String(formData.get("content_en") ?? "").trim() || null;
    const start_date = String(formData.get("start_date") ?? "").trim();
    const end_date = String(formData.get("end_date") ?? "").trim() || null;

    if (!title_te && !title_en) {
      return { error: "Please enter a title in Telugu or English." };
    }
    const dateError = validateDates(start_date, end_date);
    if (dateError) return { error: dateError };

    const { error } = await supabase
      .from("announcements")
      .update({
        title_te,
        title_en,
        content_te,
        content_en,
        start_date,
        end_date,
        status: formData.get("status") === "published" ? "published" : "draft",
        is_important: formData.get("is_important") === "on",
        updated_by: ctx.profile.id,
      })
      .eq("id", id);

    if (error) return { error: error.message };

    revalidatePath("/admin");
    revalidatePath("/admin/announcements");
    revalidatePath("/te");
    revalidatePath("/en");
    revalidatePath("/te/announcements");
    revalidatePath("/en/announcements");
    return { ok: true };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Failed to update announcement." };
  }
}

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
