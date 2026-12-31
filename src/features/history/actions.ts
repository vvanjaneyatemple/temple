"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const HISTORY_SLUG = "history";

export async function saveTempleHistory(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const title_te = String(formData.get("title_te") ?? "").trim() || null;
  const title_en = String(formData.get("title_en") ?? "").trim() || null;
  const content_te = String(formData.get("content_te") ?? "").trim() || null;
  const content_en = String(formData.get("content_en") ?? "").trim() || null;
  const status = formData.get("status") === "published" ? "published" : "draft";

  if (!title_te && !title_en) {
    throw new Error("Please enter a heading in Telugu or English.");
  }

  const { data: existing } = await supabase
    .from("temple_pages")
    .select("id")
    .eq("page_slug", HISTORY_SLUG)
    .is("deleted_at", null)
    .maybeSingle();

  if (existing?.id) {
    const { error } = await supabase
      .from("temple_pages")
      .update({
        title_te,
        title_en,
        content_te,
        content_en,
        status,
        updated_by: ctx.profile.id,
      })
      .eq("id", existing.id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("temple_pages").insert({
      page_slug: HISTORY_SLUG,
      title_te,
      title_en,
      content_te,
      content_en,
      status,
      updated_by: ctx.profile.id,
    });
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin/history");
  revalidatePath("/admin");
  revalidatePath("/te/about");
  revalidatePath("/en/about");
}
