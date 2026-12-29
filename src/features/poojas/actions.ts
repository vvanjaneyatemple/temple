"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function revalidatePoojas() {
  for (const path of ["/admin/poojas", "/admin", "/te", "/en", "/te/poojas", "/en/poojas"]) {
    revalidatePath(path);
  }
}

export async function saveOpeningHours(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const weekday = Number(formData.get("weekday"));
  if (!Number.isInteger(weekday) || weekday < 0 || weekday > 6) return;

  const morning_open = String(formData.get("morning_open") ?? "06:00").trim();
  const morning_close = String(formData.get("morning_close") ?? "11:00").trim();
  const evening_open = String(formData.get("evening_open") ?? "18:00").trim();
  const evening_close = String(formData.get("evening_close") ?? "20:00").trim();

  const { error } = await supabase.from("weekly_opening_hours").upsert(
    {
      weekday,
      morning_open,
      morning_close,
      evening_open,
      evening_close,
      status: "published",
      deleted_at: null,
      updated_by: ctx.profile.id,
    },
    { onConflict: "weekday" },
  );
  if (error) throw new Error(error.message);
  revalidatePoojas();
}

export async function createPooja(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const pooja_name_te = String(formData.get("pooja_name_te") ?? "").trim() || null;
  const pooja_name_en = String(formData.get("pooja_name_en") ?? "").trim() || null;
  if (!pooja_name_te && !pooja_name_en) throw new Error("Please enter a pooja name.");

  const kind = formData.get("kind") === "special" ? "special" : "daily";
  const special_date = String(formData.get("special_date") ?? "").trim() || null;
  const start_time = String(formData.get("start_time") ?? "").trim() || null;
  const dayRaw = String(formData.get("weekday") ?? "").trim();
  const days_of_week = dayRaw !== "" && Number.isInteger(Number(dayRaw)) ? [Number(dayRaw)] : null;

  const { error } = await supabase.from("pooja_schedule").insert({
    pooja_name_te,
    pooja_name_en,
    description_te: String(formData.get("description_te") ?? "").trim() || null,
    description_en: String(formData.get("description_en") ?? "").trim() || null,
    kind,
    days_of_week,
    special_date: kind === "special" ? special_date : null,
    start_time,
    status: formData.get("status") === "published" ? "published" : "draft",
    updated_by: ctx.profile.id,
  });
  if (error) throw new Error(error.message);
  revalidatePoojas();
}

export async function setPoojaStatus(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["draft", "published", "archived"].includes(status)) return;
  const { error } = await supabase
    .from("pooja_schedule")
    .update({ status, updated_by: ctx.profile.id })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePoojas();
}

export async function deletePooja(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const { error } = await supabase
    .from("pooja_schedule")
    .update({ deleted_at: new Date().toISOString(), status: "draft", updated_by: ctx.profile.id })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePoojas();
}

export async function updatePooja(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();
  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const pooja_name_te = String(formData.get("pooja_name_te") ?? "").trim() || null;
  const pooja_name_en = String(formData.get("pooja_name_en") ?? "").trim() || null;
  if (!pooja_name_te && !pooja_name_en) throw new Error("Please enter a pooja name.");

  const kind = formData.get("kind") === "special" ? "special" : "daily";
  const special_date = String(formData.get("special_date") ?? "").trim() || null;
  const start_time = String(formData.get("start_time") ?? "").trim() || null;
  const dayRaw = String(formData.get("weekday") ?? "").trim();
  const days_of_week = dayRaw !== "" && Number.isInteger(Number(dayRaw)) ? [Number(dayRaw)] : null;
  const status = formData.get("status") === "published" ? "published" : "draft";

  const { error } = await supabase
    .from("pooja_schedule")
    .update({
      pooja_name_te,
      pooja_name_en,
      kind,
      days_of_week,
      special_date: kind === "special" ? special_date : null,
      start_time,
      status,
      updated_by: ctx.profile.id,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePoojas();
}

export async function savePoojaCosts(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const namesTe = formData.getAll("cost_name_te").map((v) => String(v).trim());
  const namesEn = formData.getAll("cost_name_en").map((v) => String(v).trim());
  const amounts = formData.getAll("cost_amount").map((v) => Number(v));
  const notesEn = formData.getAll("cost_note_en").map((v) => String(v).trim());

  const items = namesEn
    .map((nameEn, i) => ({
      nameTe: namesTe[i] || nameEn,
      nameEn: nameEn || namesTe[i],
      amount: Number.isFinite(amounts[i]) && amounts[i] >= 0 ? amounts[i] : 0,
      noteEn: notesEn[i] || undefined,
      noteTe: notesEn[i] || undefined,
    }))
    .filter((item) => item.nameEn || item.nameTe);

  const { data: existing } = await supabase
    .from("site_settings")
    .select("id")
    .eq("setting_key", "pooja_seva_costs")
    .eq("language", "all")
    .is("deleted_at", null)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("site_settings")
      .update({ setting_value: { items }, is_public: true, updated_by: ctx.profile.id })
      .eq("id", existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("site_settings").insert({
      setting_key: "pooja_seva_costs",
      language: "all",
      is_public: true,
      setting_value: { items },
      updated_by: ctx.profile.id,
    });
    if (error) throw new Error(error.message);
  }

  revalidatePoojas();
}
