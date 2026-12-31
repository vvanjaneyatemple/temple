import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";
import { getPublicTempleHistory } from "@/lib/queries/public";
import { PageContainer, PageHeader } from "@/components/page-shell";

export const revalidate = 300;

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];
  const history = await getPublicTempleHistory();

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

          {history ? (
            <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
              <h2 className="font-serif text-2xl font-bold text-maroon">
                {history.title[locale]}
              </h2>
              <div className="mt-1.5 h-0.5 w-10 rounded-full bg-gold" />
              <div className="mt-4 space-y-4 text-base leading-relaxed text-stone-700">
                {history.content[locale]
                  .split(/\n\s*\n/)
                  .map((para) => para.trim())
                  .filter(Boolean)
                  .map((para, idx) => (
                    <p key={idx} className="whitespace-pre-line">
                      {para}
                    </p>
                  ))}
              </div>
            </section>
          ) : (
            <p className="flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              {t.historySoon}
            </p>
          )}
        </div>
      </PageContainer>
    </>
  );
}
