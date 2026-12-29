import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Security alerts for donation-detail changes.
 *
 * Two channels, both optional and env-gated (missing config = skipped, never
 * crashes the save):
 *  - Email via Resend (EMAIL_API_KEY + EMAIL_FROM) to every active Super Admin.
 *  - WhatsApp via the free CallMeBot API (WHATSAPP_ALERT_PHONE(S) +
 *    CALLMEBOT_APIKEY). Setup: the committee phone sends
 *    "I allow callmebot to send me messages" to CallMeBot's number and gets
 *    an API key back. Env format: one phone, or comma list of phone:key
 *    pairs for several phones.
 *
 * This function never throws — alerting must not break saving.
 */

export const DONATION_TRACKED_FIELDS = [
  "upi_id",
  "account_holder",
  "bank_name",
  "branch",
  "account_number",
  "ifsc",
  "upi_qr_image_key",
  "status",
] as const;

export type DonationSnapshot = Partial<Record<(typeof DONATION_TRACKED_FIELDS)[number], string | null>>;

const FIELD_LABELS: Record<string, string> = {
  upi_id: "UPI ID",
  account_holder: "Account holder",
  bank_name: "Bank name",
  branch: "Branch",
  account_number: "Account number",
  ifsc: "IFSC",
  upi_qr_image_key: "UPI QR image",
  status: "Publish status",
};

function normalize(value: unknown): string {
  return value == null ? "" : String(value).trim();
}

export function diffDonationFields(
  before: DonationSnapshot,
  after: DonationSnapshot,
): Array<{ field: string; label: string; from: string; to: string }> {
  return DONATION_TRACKED_FIELDS.filter(
    (field) => normalize(before[field]) !== normalize(after[field]),
  ).map((field) => ({
    field,
    label: FIELD_LABELS[field] ?? field,
    from: normalize(before[field]),
    to: normalize(after[field]),
  }));
}

function displayValue(field: string, value: string): string {
  if (!value) return "—";
  if (field === "account_number" && value.length > 4) {
    return `••••${value.slice(-4)}`;
  }
  if (field === "upi_qr_image_key") return "QR image updated";
  return value;
}

async function getSuperAdminEmails(): Promise<string[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: profiles } = await supabase
      .from("admin_profiles")
      .select("auth_user_id")
      .eq("role", "super_admin")
      .eq("status", "active");
    if (!profiles?.length) return [];

    const admin = createSupabaseAdminClient();
    const { data } = await admin.auth.admin.listUsers({ perPage: 500 });
    const ids = new Set(profiles.map((p) => p.auth_user_id));
    return (data?.users ?? [])
      .filter((u) => ids.has(u.id) && u.email)
      .map((u) => u.email as string);
  } catch {
    return [];
  }
}

async function sendEmailAlert(subject: string, text: string): Promise<void> {
  const apiKey = process.env.EMAIL_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) {
    console.warn("[alerts] Email alert skipped: EMAIL_API_KEY/EMAIL_FROM not configured.");
    return;
  }
  const recipients = await getSuperAdminEmails();
  if (recipients.length === 0) {
    console.warn("[alerts] Email alert skipped: no active Super Admin emails found.");
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from, to: recipients, subject, text }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    console.error(`[alerts] Resend email alert failed with status ${res.status}.`);
  }
}

interface WhatsAppTarget {
  phone: string;
  apiKey: string;
}

function parseWhatsAppTargets(): WhatsAppTarget[] {
  const globalKey = (process.env.CALLMEBOT_APIKEY ?? "").trim();
  const raw = process.env.WHATSAPP_ALERT_PHONES ?? process.env.WHATSAPP_ALERT_PHONE ?? "";
  const targets: WhatsAppTarget[] = [];
  for (const entry of raw.split(",").map((s) => s.trim()).filter(Boolean)) {
    const separator = entry.indexOf(":");
    if (separator > 0) {
      const ownKey = entry.slice(separator + 1).trim();
      if (ownKey) targets.push({ phone: entry.slice(0, separator).trim(), apiKey: ownKey });
    } else if (globalKey) {
      targets.push({ phone: entry, apiKey: globalKey });
    }
  }
  return targets;
}

async function sendWhatsAppAlert(text: string): Promise<void> {
  const targets = parseWhatsAppTargets();
  if (targets.length === 0) {
    console.warn("[alerts] WhatsApp alert skipped: WHATSAPP_ALERT_PHONE(S)/CALLMEBOT_APIKEY not configured.");
    return;
  }
  for (const { phone, apiKey } of targets) {
    try {
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(phone)}&text=${encodeURIComponent(text)}&apikey=${encodeURIComponent(apiKey)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
      if (!res.ok) {
        console.error(`[alerts] WhatsApp alert to …${phone.slice(-4)} failed with status ${res.status}.`);
      }
    } catch {
      console.error(`[alerts] WhatsApp alert to …${phone.slice(-4)} failed.`);
    }
  }
}

export async function sendDonationChangeAlert(options: {
  changedByEmail: string;
  before: DonationSnapshot;
  after: DonationSnapshot;
}): Promise<void> {
  try {
    const changes = diffDonationFields(options.before, options.after);
    if (changes.length === 0) return;

    const when = new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "medium",
      timeZone: "Asia/Kolkata",
    }).format(new Date());

    const lines = changes.map(
      (c) => `• ${c.label}: ${displayValue(c.field, c.from)} → ${displayValue(c.field, c.to)}`,
    );
    const body = [
      "Temple website alert: donation details were changed.",
      "",
      `Changed by: ${options.changedByEmail}`,
      `When: ${when} (IST)`,
      `Fields changed (${changes.length}):`,
      ...lines,
      "",
      "If this was not expected, sign in to the admin dashboard immediately, revert the details, and check Audit Logs.",
      "Sri Veeranjaneya Swamy Devalayam website",
    ].join("\n");

    const subject = "Temple website alert: donation details changed";
    await Promise.allSettled([sendEmailAlert(subject, body), sendWhatsAppAlert(body)]);
  } catch (error) {
    console.error("[alerts] Donation change alert failed:", error instanceof Error ? error.message : error);
  }
}
