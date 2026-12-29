import { notFound } from "next/navigation";
import { CalendarDays, Camera, PlayCircle } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { getPublicFestivals } from "@/lib/queries/public";
import { PageContainer, PageHeader } from "@/components/page-shell";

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
            <article
              key={festival.slug}
              className="rounded-2xl border border-sand bg-white p-5 shadow-sm"
            >
              <span className="inline-flex rounded-full bg-sand p-2.5 text-maroon">
                <CalendarDays className="h-5 w-5" />
              </span>
              <h2 className="mt-3 font-serif text-lg font-bold text-stone-900">
                {festival.name[locale]}
              </h2>
              <p className="mt-1 text-sm text-stone-600">{festival.occasion[locale]}</p>
              <p className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs font-medium text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <Camera className="h-3.5 w-3.5 text-gold" /> {t.photosSoon}
                </span>
                <span className="inline-flex items-center gap-1">
                  <PlayCircle className="h-3.5 w-3.5 text-gold" /> {t.noVideos}
                </span>
              </p>
            </article>
          ))}
        </div>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-stone-500">
          {t.galleryNote}
        </p>
      </PageContainer>
    </>
  );
}
