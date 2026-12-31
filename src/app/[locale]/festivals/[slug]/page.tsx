import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Camera, PlayCircle } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { getPublicFestivalDetail } from "@/lib/queries/public-festival";
import { YoutubeEmbed } from "@/components/youtube-embed";
import { PageContainer, PageHeader } from "@/components/page-shell";

export const revalidate = 300;

export default async function FestivalDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const t = ui[locale];
  const isTe = locale === "te";

  const detail = await getPublicFestivalDetail(slug);
  if (!detail) notFound();

  const { festival, albumsByYear, videos } = detail;

  return (
    <>
      <PageHeader title={festival.name[locale]} subtitle={festival.occasion[locale]} />
      <PageContainer>
        <div className="mb-6">
          <Link
            href={`/${locale}/festivals`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon hover:text-maroon-dark"
          >
            <ArrowLeft className="h-4 w-4" />
            {isTe ? "అన్ని పండుగలు" : "All Festivals"}
          </Link>
        </div>

        {/* Yearly Photo Galleries */}
        <section className="space-y-6">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-maroon">
            <Camera className="h-5 w-5 text-gold" />
            {isTe ? "సంవత్సరాల వారీగా ఫోటో గ్యాలరీ" : "Yearly Photo Gallery"}
          </h2>

          {albumsByYear.length === 0 ? (
            <div className="rounded-2xl border border-sand bg-white p-6 text-sm text-stone-600 shadow-sm">
              <p>{t.photosSoon}</p>
              <Link
                href={`/${locale}/gallery`}
                className="mt-3 inline-flex items-center gap-1.5 font-semibold text-maroon underline"
              >
                {t.navGallery}
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {albumsByYear.map(({ yearLabel, albums }) => (
                <div key={yearLabel} className="space-y-3">
                  <h3 className="inline-flex items-center gap-2 rounded-full bg-maroon/10 px-4 py-1 font-serif text-base font-bold text-maroon">
                    <CalendarDays className="h-4 w-4 text-gold" />
                    {yearLabel}
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {albums.map((album) => (
                      <Link
                        key={album.id}
                        href={`/${locale}/gallery/${album.slug}`}
                        className="group overflow-hidden rounded-2xl border border-sand bg-white shadow-sm transition hover:border-gold"
                      >
                        <div className="relative aspect-[16/10] bg-ivory">
                          {album.coverUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={album.coverUrl}
                              alt={album.name[locale]}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-maroon/40">
                              <Camera className="h-8 w-8" />
                            </div>
                          )}
                          <span className="absolute bottom-2 right-2 rounded-full bg-maroon-dark/85 px-2.5 py-0.5 text-xs font-semibold text-white">
                            {album.photoCount} {t.photosWord}
                          </span>
                        </div>
                        <div className="p-4">
                          <p className="font-serif text-base font-bold text-maroon">
                            {album.name[locale]}
                          </p>
                          {album.eventDate ? (
                            <p className="mt-0.5 text-xs text-stone-500">{album.eventDate}</p>
                          ) : null}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Attached YouTube Videos */}
        <section className="mt-10 space-y-4">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-maroon">
            <PlayCircle className="h-5 w-5 text-gold" />
            {t.videosTitle}
          </h2>

          {videos.length === 0 ? (
            <div className="rounded-2xl border border-sand bg-white p-6 text-sm text-stone-600 shadow-sm">
              <p>{t.noVideos}</p>
              <Link
                href={`/${locale}/videos`}
                className="mt-3 inline-flex items-center gap-1.5 font-semibold text-maroon underline"
              >
                {t.navVideos}
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <article
                  key={video.id}
                  className="rounded-2xl border border-sand bg-white p-4 shadow-sm"
                >
                  <YoutubeEmbed
                    videoId={video.videoId}
                    type={video.type}
                    thumbnailUrl={video.thumbnailUrl}
                    title={video.title[locale]}
                  />
                  <p className="mt-2.5 text-sm font-semibold text-stone-900">
                    {video.title[locale]}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </PageContainer>
    </>
  );
}
