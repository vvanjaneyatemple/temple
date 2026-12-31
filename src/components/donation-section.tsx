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
        {/* Left: UPI QR Panel */}
        <div className="flex flex-col items-center justify-center border-b border-sand bg-ivory/70 p-6 text-center md:border-b-0 md:border-r">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-maroon/10 px-3 py-1 text-xs font-semibold text-maroon">
            <QrCode className="h-3.5 w-3.5" />
            {isTe ? "UPI / QR చెల్లింపు" : "UPI / QR Payment"}
          </span>

          <div className="mt-3 rounded-2xl border border-gold/50 bg-white p-3 shadow-sm">
            <Image
              src={donation.upiQrImage}
              alt={t.upiScan}
              width={184}
              height={184}
              className="h-44 w-44 rounded-lg object-contain"
            />
          </div>

          <p className="mt-3 max-w-52 text-xs font-medium leading-relaxed text-stone-700">
            {t.upiScan}
          </p>

          {donation.upiId ? (
            <div className="mt-2.5 flex items-center gap-2 rounded-xl border border-sand bg-white px-3 py-1.5">
              <span className="text-xs font-semibold text-stone-800">{donation.upiId}</span>
              <CopyButton value={donation.upiId} label="UPI ID" />
            </div>
          ) : null}
        </div>

        {/* Right: Bank Transfer Details */}
        <div className="flex flex-col justify-between p-5 sm:p-6">
          <div>
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-maroon">
              <Building2 className="h-4 w-4 text-gold" />
              {t.bankDetails}
            </h3>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-sand/80 bg-ivory/60 px-3.5 py-2.5 sm:col-span-2">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  {t.accountHolder}
                </p>
                <p className="mt-0.5 text-sm font-bold text-stone-900">{donation.accountHolder}</p>
              </div>

              <div className="rounded-xl border border-sand/80 bg-ivory/60 px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  {t.bank}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-stone-900">{donation.bankName}</p>
              </div>

              <div className="rounded-xl border border-sand/80 bg-ivory/60 px-3.5 py-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  {t.branch}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-stone-900">{donation.branch}</p>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-sand/80 bg-ivory/60 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                    {t.accountNumber}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-maroon">
                    {donation.accountNumber}
                  </p>
                </div>
                <CopyButton value={donation.accountNumber} label={t.accountNumber} />
              </div>

              <div className="flex items-center justify-between gap-2 rounded-xl border border-sand/80 bg-ivory/60 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                    {t.ifsc}
                  </p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-maroon">{donation.ifsc}</p>
                </div>
                <CopyButton value={donation.ifsc} label={t.ifsc} />
              </div>
            </div>
          </div>

          <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-200/80">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>{t.donationNote}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
