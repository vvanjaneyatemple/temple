import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TEMPLE } from "@/lib/sample-data";
import { saveContactInfo } from "@/features/contact/actions";

interface ContactSettingValue {
  addressLines?: string[];
  phoneDisplay?: string;
  email?: string;
  mapUrl?: string;
  youtubeUrl?: string;
}

export default async function AdminContactPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("site_settings")
    .select("setting_value, updated_at")
    .eq("setting_key", "contact_info")
    .eq("language", "all")
    .is("deleted_at", null)
    .maybeSingle();

  const val = (data?.setting_value ?? {}) as ContactSettingValue;
  const address = (val.addressLines?.length ? val.addressLines : TEMPLE.addressLines).join("\n");
  const phoneDisplay = val.phoneDisplay || TEMPLE.phoneDisplay;
  const email = val.email || TEMPLE.email;
  const mapUrl = val.mapUrl || TEMPLE.mapUrl;
  const youtubeUrl = val.youtubeUrl || TEMPLE.youtubeUrl;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#7A1C1C]">Contact Information</h1>
        <p className="mt-1 text-sm text-[#6B5A4E]">
          Update the temple address, phone number, email, Google Maps link, and YouTube channel link.
        </p>
      </div>

      <form action={saveContactInfo} className="space-y-4 rounded-2xl border border-[#E5D5C0] bg-white p-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
            Address (one line per line)
          </label>
          <textarea
            name="address"
            rows={4}
            defaultValue={address}
            className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Phone Number
            </label>
            <input
              name="phone_display"
              defaultValue={phoneDisplay}
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Email
            </label>
            <input
              name="email"
              type="email"
              defaultValue={email}
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Google Maps URL
            </label>
            <input
              name="map_url"
              type="url"
              defaultValue={mapUrl}
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              YouTube Channel URL
            </label>
            <input
              name="youtube_url"
              type="url"
              defaultValue={youtubeUrl}
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#D9531E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b84315]"
        >
          Save Contact Info
        </button>
      </form>
    </div>
  );
}
