import Image from "next/image";
import { Building2, QrCode, ShieldAlert } from "lucide-react";
import { ui, type Locale } from "@/lib/i18n";
import { getPublicDonation } from "@/lib/queries/public";
import { CopyButton } from "@/components/copy-button";

export async function DonationSection({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const donation = await getPublicDonation();
  const isTe = locale === "te";

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
      <div className="grid md:grid-cols-[280px_1fr]">
        {/* Left: Maroon UPI QR Panel */}
        <div className="flex flex-col items-center justify-center bg-gradient-to-b from-maroon to-maroon-dark p-6 text-center text-white">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-gold-soft ring-1 ring-gold/40">
            <QrCode className="h-3.5 w-3.5" />
            {isTe ? "UPI / QR చెల్లింపు" : "Scan & Pay via UPI"}
          </span>

          <div className="mt-4 rounded-2xl bg-white p-3 shadow-md ring-2 ring-gold/60">
            <Image
              src={donation.upiQrImage}
              alt={t.upiScan}
              width={176}
              height={176}
              className="h-44 w-44 rounded-lg object-contain"
            />
          </div>

          <p className="mt-3 max-w-52 text-xs leading-relaxed text-amber-100/90">
            {t.upiScan}
          </p>

          <p className="mt-1.5 text-[11px] font-semibold tracking-wide text-gold-soft/90">
            GPay · PhonePe · Paytm · BHIM
          </p>

          {donation.upiId ? (
            <div className="mt-3 flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 ring-1 ring-white/20">
              <span className="text-xs font-semibold text-white">{donation.upiId}</span>
              <CopyButton value={donation.upiId} label="UPI ID" />
            </div>
          ) : null}
        </div>

        {/* Right: Clean Flat Bank Transfer List (no nested boxes) */}
        <div className="flex flex-col justify-between p-6">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-maroon">
                <Building2 className="h-4 w-4 text-gold" />
                {t.bankDetails}
              </h3>
              <span className="text-xs font-medium text-stone-500">
                {isTe ? "NEFT / IMPS / RTGS" : "Direct Bank Transfer (NEFT / IMPS)"}
              </span>
            </div>

            <dl className="divide-y divide-sand border-y border-sand text-sm">
              <div className="flex flex-col gap-0.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                <dt className="shrink-0 text-stone-500">{t.accountHolder}</dt>
                <dd className="font-semibold text-stone-900 sm:text-right">
                  {donation.accountHolder}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-6 py-3">
                <dt className="shrink-0 text-stone-500">{t.bank}</dt>
                <dd className="font-semibold text-stone-900">{donation.bankName}</dd>
              </div>

              <div className="flex items-center justify-between gap-6 py-3">
                <dt className="shrink-0 text-stone-500">{t.branch}</dt>
                <dd className="font-semibold text-stone-900">{donation.branch}</dd>
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="shrink-0 text-stone-500">{t.accountNumber}</dt>
                <dd className="flex items-center gap-2.5">
                  <span className="font-mono text-base font-bold tracking-wider text-maroon">
                    {donation.accountNumber}
                  </span>
                  <CopyButton value={donation.accountNumber} label={t.accountNumber} />
                </dd>
              </div>

              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="shrink-0 text-stone-500">{t.ifsc}</dt>
                <dd className="flex items-center gap-2.5">
                  <span className="font-mono text-base font-bold tracking-wider text-maroon">
                    {donation.ifsc}
                  </span>
                  <CopyButton value={donation.ifsc} label={t.ifsc} />
                </dd>
              </div>
            </dl>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-stone-600">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{t.donationNote}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
