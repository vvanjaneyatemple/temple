"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function saveDonationDetails(formData: FormData) {
  const ctx = await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "").trim() || null;
  const payload = {
    upi_id: String(formData.get("upi_id") ?? "").trim() || null,
    account_holder: String(formData.get("account_holder") ?? "").trim() || null,
    bank_name: String(formData.get("bank_name") ?? "").trim() || null,
    branch: String(formData.get("branch") ?? "").trim() || null,
    account_number: String(formData.get("account_number") ?? "").trim() || null,
    ifsc: String(formData.get("ifsc") ?? "").trim().toUpperCase() || null,
    instructions_te: String(formData.get("instructions_te") ?? "").trim() || null,
    instructions_en: String(formData.get("instructions_en") ?? "").trim() || null,
    status: formData.get("status") === "published" ? "published" : "draft",
    updated_by: ctx.profile.id,
  };

  if (id) {
    const { error } = await supabase.from("donation_details").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("donation_details").insert(payload);
    if (error) throw new Error(error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/donations");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/donations");
  revalidatePath("/en/donations");
}
