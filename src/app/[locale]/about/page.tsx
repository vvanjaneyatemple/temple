import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];

  return (
    <>
      <PageHeader title={t.aboutTitle} subtitle={TEMPLE.name[locale]} />
      <PageContainer>
        <div className="max-w-3xl space-y-6">
          <p className="text-lg leading-relaxed text-stone-800">{t.welcomeText}</p>
          <dl className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
            <div className="border-b border-sand px-5 py-3.5">
              <dt className="text-sm font-medium text-stone-500">
                {locale === "te" ? "దేవాలయ కమిటీ" : "Temple Committee"}
              </dt>
              <dd className="font-semibold text-stone-900">{TEMPLE.committee}</dd>
            </div>
            <div className="border-b border-sand px-5 py-3.5">
              <dt className="text-sm font-medium text-stone-500">
                {locale === "te" ? "నమోదు సంఖ్య" : "Registration No."}
              </dt>
              <dd className="font-semibold text-stone-900">{TEMPLE.regdNo}</dd>
            </div>
            <div className="px-5 py-3.5">
              <dt className="text-sm font-medium text-stone-500">
                {locale === "te" ? "చిరునామా" : "Address"}
              </dt>
              <dd className="font-semibold text-stone-900">
                {TEMPLE.addressLines.join(" ")}
              </dd>
            </div>
          </dl>
          <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            {t.historySoon}
          </p>
        </div>
      </PageContainer>
    </>
  );
}
