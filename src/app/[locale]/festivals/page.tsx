import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, Camera, PlayCircle } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { getPublicFestivals } from "@/lib/queries/public";
import { PageContainer, PageHeader } from "@/components/page-shell";

export const revalidate = 300;

export default async function FestivalsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];
  const festivals = await getPublicFestivals();

  return (
    <>
      <PageHeader title={t.navFestivals} subtitle={t.adminDatesNote} />
      <PageContainer>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {festivals.map((festival) => (
            <Link
              key={festival.slug}
              href={`/${locale}/festivals/${festival.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-sand bg-white p-5 shadow-sm transition hover:border-gold hover:bg-ivory/40"
            >
              <div>
                <span className="inline-flex rounded-full bg-sand p-2.5 text-maroon">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <h2 className="mt-3 font-serif text-lg font-bold text-stone-900 group-hover:text-maroon">
                  {festival.name[locale]}
                </h2>
                <p className="mt-1 text-sm text-stone-600">{festival.occasion[locale]}</p>
              </div>
              <p className="mt-4 flex items-center justify-between text-xs font-semibold text-maroon">
                <span className="inline-flex items-center gap-2 text-stone-500">
                  <Camera className="h-3.5 w-3.5 text-gold" />
                  <PlayCircle className="h-3.5 w-3.5 text-gold" />
                  {locale === "te" ? "ఫోటోలు & వీడియోలు" : "Photos & Videos"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </p>
            </Link>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-stone-500">
          {t.galleryNote}
        </p>
      </PageContainer>
    </>
  );
}
