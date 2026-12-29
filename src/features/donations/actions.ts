"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DONATION_TRACKED_FIELDS,
  sendDonationChangeAlert,
  type DonationSnapshot,
} from "@/lib/alerts";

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

  // Snapshot current values so we only alert when something really changed.
  let before: DonationSnapshot = {};
  if (id) {
    const { data: current } = await supabase
      .from("donation_details")
      .select(DONATION_TRACKED_FIELDS.join(","))
      .eq("id", id)
      .maybeSingle();
    if (current) before = current as DonationSnapshot;
  }

  if (id) {
    const { error } = await supabase.from("donation_details").update(payload).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase.from("donation_details").insert(payload);
    if (error) throw new Error(error.message);
  }

  // Email + WhatsApp alerts to Super Admins (no-ops until env is configured).
  await sendDonationChangeAlert({
    changedByEmail: ctx.email ?? ctx.profile.id,
    before,
    after: payload as DonationSnapshot,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/donations");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/donations");
  revalidatePath("/en/donations");
}
