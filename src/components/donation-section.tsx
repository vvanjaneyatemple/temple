import Image from "next/image";
import { ShieldAlert } from "lucide-react";
import { ui, type Locale } from "@/lib/i18n";
import { getPublicDonation } from "@/lib/queries/public";

export async function DonationSection({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const donation = await getPublicDonation();

  const rows: Array<[string, string]> = [
    [t.accountHolder, donation.accountHolder],
    [t.bank, donation.bankName],
    [t.branch, donation.branch],
    [t.accountNumber, donation.accountNumber],
    [t.ifsc, donation.ifsc],
  ];

  return (
    <div className="grid gap-4 md:grid-cols-[auto_1fr] md:items-start">
      <figure className="mx-auto w-fit rounded-2xl border border-gold/50 bg-white p-3 shadow-sm">
        <Image
          src={donation.upiQrImage}
          alt={t.upiScan}
          width={176}
          height={176}
          className="h-44 w-44 rounded-lg object-contain"
        />
        <figcaption className="mt-2 max-w-44 text-center text-xs font-medium text-stone-700">
          {t.upiScan}
        </figcaption>
      </figure>

      <div>
        <dl className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
          {donation.upiId ? (
            <div className="flex flex-col gap-0.5 border-b border-sand px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
              <dt className="text-sm font-medium text-stone-500">UPI ID</dt>
              <dd className="text-sm font-semibold text-stone-900">{donation.upiId}</dd>
            </div>
          ) : null}
          {rows.map(([label, value]) => (
            <div
              key={label}
              className="flex flex-col gap-0.5 border-b border-sand px-4 py-2 last:border-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <dt className="text-sm font-medium text-stone-500">{label}</dt>
              <dd className="break-all text-sm font-semibold text-stone-900 sm:text-right">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t.verifyNote} {t.donationNote}</span>
        </p>
      </div>
    </div>
  );
}
