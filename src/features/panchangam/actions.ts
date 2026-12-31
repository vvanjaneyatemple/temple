"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isValidDateString } from "@/lib/panchangam";

function cleanField(formData: FormData, key: string): string | null {
  const val = String(formData.get(key) ?? "").trim();
  return val || null;
}

export async function upsertPanchangamOverride(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const panchangam_date = String(formData.get("panchangam_date") ?? "").trim();
  if (!isValidDateString(panchangam_date)) {
    throw new Error("Please select a valid date.");
  }

  const tithi_te = cleanField(formData, "tithi_te");
  const tithi_en = cleanField(formData, "tithi_en");
  const nakshatra_te = cleanField(formData, "nakshatra_te");
  const nakshatra_en = cleanField(formData, "nakshatra_en");
  const masa_te = cleanField(formData, "masa_te");
  const masa_en = cleanField(formData, "masa_en");
  const festival_te = cleanField(formData, "festival_te");
  const festival_en = cleanField(formData, "festival_en");
  const notes_te = cleanField(formData, "notes_te");
  const notes_en = cleanField(formData, "notes_en");
  const status = formData.get("status") === "draft" ? "draft" : "published";

  if (
    !tithi_te &&
    !tithi_en &&
    !nakshatra_te &&
    !nakshatra_en &&
    !masa_te &&
    !masa_en &&
    !festival_te &&
    !festival_en &&
    !notes_te &&
    !notes_en
  ) {
    throw new Error("Please fill at least one override field or festival/note.");
  }

  const { error } = await supabase.from("panchangam_overrides").upsert(
    {
      panchangam_date,
      tithi_te,
      tithi_en,
      nakshatra_te,
      nakshatra_en,
      masa_te,
      masa_en,
      festival_te,
      festival_en,
      notes_te,
      notes_en,
      status,
      updated_at: new Date().toISOString(),
      updated_by: ctx.profile.id,
    },
    { onConflict: "panchangam_date" },
  );

  if (error) throw new Error(error.message);

  revalidatePath("/admin/panchangam");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/panchangam");
  revalidatePath("/en/panchangam");
}

export async function deletePanchangamOverride(formData: FormData) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "").trim();
  if (!id) return;

  const { error } = await supabase.from("panchangam_overrides").delete().eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin/panchangam");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/panchangam");
  revalidatePath("/en/panchangam");
}
