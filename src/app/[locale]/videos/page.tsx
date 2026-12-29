import { notFound } from "next/navigation";
import { PlayCircle, Radio } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function VideosPage({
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
      <PageHeader title={t.navVideos} subtitle={t.liveDarshan} />
      <PageContainer>
        <div className="grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
              <Radio className="h-5 w-5 text-red-600" /> {t.liveDarshan}
            </h2>
            <p className="mt-3 leading-relaxed text-stone-600">{t.noLive}</p>
          </article>
          <article className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
              <PlayCircle className="h-5 w-5 text-gold" /> {t.videosTitle}
            </h2>
            <p className="mt-3 leading-relaxed text-stone-600">{t.noVideos}</p>
            <a
              href={TEMPLE.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark"
            >
              <PlayCircle className="h-4 w-4" /> {t.watchChannel}
            </a>
          </article>
        </div>
      </PageContainer>
    </>
  );
}
