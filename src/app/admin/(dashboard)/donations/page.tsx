import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { saveDonationDetails } from "@/features/donations/actions";
import { DONATION } from "@/lib/sample-data";

export default async function AdminDonationsPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const { data: current } = await supabase
    .from("donation_details")
    .select("*")
    .is("deleted_at", null)
    .order("updated_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Donation Details</h1>
        <p className="mt-1 text-sm text-stone-600">
          Super Admin + MFA only. Every change is recorded in the immutable audit log, and
          bank/UPI changes trigger an email + WhatsApp alert to all Super Admins.
        </p>
      </div>

      <form
        action={saveDonationDetails}
        className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm"
      >
        {current?.id ? <input type="hidden" name="id" value={current.id} /> : null}

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Account Holder Name</label>
            <input
              name="account_holder"
              defaultValue={current?.account_holder ?? DONATION.accountHolder}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">UPI ID (optional)</label>
            <input
              name="upi_id"
              defaultValue={current?.upi_id ?? DONATION.upiId ?? ""}
              placeholder="e.g. temple@indianbk"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Bank Name</label>
            <input
              name="bank_name"
              defaultValue={current?.bank_name ?? DONATION.bankName}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Branch</label>
            <input
              name="branch"
              defaultValue={current?.branch ?? DONATION.branch}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Account Number</label>
            <input
              name="account_number"
              defaultValue={current?.account_number ?? DONATION.accountNumber}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">IFSC</label>
            <input
              name="ifsc"
              defaultValue={current?.ifsc ?? DONATION.ifsc}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm uppercase text-stone-900"
            />
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Instructions (Telugu)</label>
            <textarea
              name="instructions_te"
              rows={2}
              defaultValue={current?.instructions_te ?? ""}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Instructions (English)</label>
            <textarea
              name="instructions_en"
              rows={2}
              defaultValue={current?.instructions_en ?? ""}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <select
            name="status"
            defaultValue={current?.status ?? "published"}
            className="rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <button
            type="submit"
            className="rounded-full bg-maroon px-6 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark"
          >
            Save Donation Details
          </button>
        </div>
      </form>
    </div>
  );
}
