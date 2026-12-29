"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function saveContactInfo(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const addressRaw = String(formData.get("address") ?? "").trim();
  const addressLines = addressRaw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const phoneDisplay = String(formData.get("phone_display") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const mapUrl = String(formData.get("map_url") ?? "").trim();
  const youtubeUrl = String(formData.get("youtube_url") ?? "").trim();

  const setting_value = {
    addressLines,
    phoneDisplay,
    email,
    mapUrl,
    youtubeUrl,
  };

  const { data: existing } = await supabase
    .from("site_settings")
    .select("id")
    .eq("setting_key", "contact_info")
    .eq("language", "all")
    .is("deleted_at", null)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("site_settings")
      .update({ setting_value, is_public: true, updated_by: ctx.profile.id })
      .eq("id", existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("site_settings").insert({
      setting_key: "contact_info",
      language: "all",
      is_public: true,
      setting_value,
      updated_by: ctx.profile.id,
    });
    if (error) throw new Error(error.message);
  }

  for (const path of ["/admin/contact", "/admin", "/te", "/en", "/te/contact", "/en/contact"]) {
    revalidatePath(path);
  }
}
