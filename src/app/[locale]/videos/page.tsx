import { notFound } from "next/navigation";
import { PlayCircle, Radio } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";
import { getPublicLiveStatus, getPublicVideos } from "@/lib/queries/public";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { YoutubeEmbed } from "@/components/youtube-embed";
import { youtubeWatchUrl } from "@/lib/youtube";

export default async function VideosPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];

  const [videos, live] = await Promise.all([getPublicVideos(), getPublicLiveStatus()]);
  const featured = videos.find((video) => video.isFeatured) ?? videos[0];

  return (
    <>
      <PageHeader title={t.navVideos} subtitle={t.liveDarshan} />
      <PageContainer>
        <div className="space-y-10">
          <section>
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-maroon">
              <Radio className="h-6 w-6 text-red-600" /> {t.liveDarshan}
              {live.effectivelyLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase text-white">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
                  Live
                </span>
              ) : null}
            </h2>

            {live.effectivelyLive && live.videoId ? (
              <div className="mt-4 max-w-4xl">
                <YoutubeEmbed
                  videoId={live.videoId}
                  type="video"
                  thumbnailUrl={`https://i.ytimg.com/vi/${live.videoId}/hqdefault.jpg`}
                  title={t.liveDarshan}
                />
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand bg-white p-6 shadow-sm">
                <p className="leading-relaxed text-stone-600">{t.noLive}</p>
                <a
                  href={TEMPLE.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark"
                >
                  <PlayCircle className="h-4 w-4" /> {t.watchChannel}
                </a>
              </div>
            )}
          </section>

          {featured ? (
            <section>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-maroon">
                <PlayCircle className="h-6 w-6 text-gold" /> {featured.title[locale]}
              </h2>
              <div className="mt-4 max-w-4xl">
                <YoutubeEmbed
                  videoId={featured.videoId}
                  type={featured.type}
                  thumbnailUrl={featured.thumbnailUrl}
                  title={featured.title[locale]}
                />
              </div>
              <p className="mt-3">
                <a
                  href={youtubeWatchUrl(featured.videoId, featured.type)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-maroon hover:underline"
                >
                  {t.watchChannel} →
                </a>
              </p>
            </section>
          ) : null}

          {videos.length > 0 ? (
            <section>
              <h2 className="font-serif text-2xl font-bold text-maroon">{t.videosTitle}</h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {videos.map((video) => (
                  <article key={video.id}>
                    <YoutubeEmbed
                      videoId={video.videoId}
                      type={video.type}
                      thumbnailUrl={video.thumbnailUrl}
                      title={video.title[locale]}
                    />
                    <h3 className="mt-2 font-semibold text-stone-900">{video.title[locale]}</h3>
                  </article>
                ))}
              </div>
            </section>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sand bg-white p-6 shadow-sm">
              <p className="leading-relaxed text-stone-600">{t.noVideos}</p>
              <a
                href={TEMPLE.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark"
              >
                <PlayCircle className="h-4 w-4" /> {t.watchChannel}
              </a>
            </div>
          )}
        </div>
      </PageContainer>
    </>
  );
}
