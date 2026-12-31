import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  Megaphone,
  PlayCircle,
  Radio,
} from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";
import {
  getPublicAnnouncements,
  getPublicDeities,
  getPublicFestivals,
  getPublicLiveStatus,
  getPublicVideos,
} from "@/lib/queries/public";
import { DonationSection } from "@/components/donation-section";
import { PanchangamCard } from "@/components/panchangam-card";
import { YoutubeEmbed } from "@/components/youtube-embed";
import { TimingsSection } from "@/components/timings-section";
import { getPanchangamForDate } from "@/lib/queries/panchangam";
import { getTodayIstDateString } from "@/lib/panchangam";

export const revalidate = 300;

function formatEventDate(dateStr: string, locale: Locale): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d, 12, 0, 0)));
}

function SectionHeading({
  title,
  href,
  linkLabel,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-xl font-bold text-maroon sm:text-2xl">{title}</h2>
        <div className="mt-1.5 h-0.5 w-10 rounded-full bg-gold" />
      </div>
      {href && linkLabel ? (
        <Link
          href={href}
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-maroon hover:text-maroon-dark"
        >
          {linkLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const t = ui[locale];
  const [announcements, deities, festivals, videos, live, panchangam] = await Promise.all([
    getPublicAnnouncements(),
    getPublicDeities(),
    getPublicFestivals(),
    getPublicVideos(),
    getPublicLiveStatus(),
    getPanchangamForDate(),
  ]);
  const mainDeity = deities.find((d) => d.isMain) ?? deities[0];
  const heroImage = mainDeity?.image ?? "/images/hanuman.jpg";
  const featuredDeities = deities.filter((d) => Boolean(d.image));
  const featuredVideo = videos.find((video) => video.isFeatured) ?? videos[0];

  return (
    <>
      {/* Hero — compact split layout with no text over the deity */}
      <section className="bg-maroon-dark text-white">
        <div className="border-b border-gold/40 bg-gradient-to-r from-[#3e0b0b] via-[#6b1818] to-[#3e0b0b] shadow-inner">
          <p className="mx-auto max-w-6xl px-4 py-2 text-center font-serif text-sm font-semibold leading-snug tracking-wide text-[#FDE68A] drop-shadow-sm sm:px-6 sm:text-base">
            {locale === "te" ? (
              <>
                <span className="mr-1.5 text-gold-soft">✦</span>
                మనోజవం మారుతతుల్యవేగం జితేంద్రియం బుద్ధిమతాం వరిష్ఠమ్ ।
                <br />
                వాతాత్మజం వానరయూథముఖ్యం శ్రీరామదూతం శరణం ప్రపద్యే ॥
                <span className="ml-1.5 text-gold-soft">✦</span>
              </>
            ) : (
              <>
                <span className="block">
                  <span className="mr-1.5 text-gold-soft">✦</span>
                  मनोजवं मारुततुल्यवेगं जितेन्द्रियं बुद्धिमतां वरिष्ठम् ।
                  <br />
                  वातात्मजं वानरयूथमुख्यं श्रीरामदूतं शरणं प्रपद्ये ॥
                  <span className="ml-1.5 text-gold-soft">✦</span>
                </span>
                <span className="mt-0.5 block text-[11px] font-normal italic text-amber-100/85 sm:text-xs">
                  Manojavam Marutatulyavegam Jitendriyam Buddhimatam Varishtham |
                  <br />
                  Vatatmajam Vanarayuthamukhyam Sriramadutam Sharanam Prapadye ||
                </span>
              </>
            )}
          </p>
        </div>
        <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-5 sm:px-6 md:grid-cols-[1fr_auto] md:py-6">
          <div>
            <h1 className="font-serif text-2xl font-bold leading-tight sm:text-3xl">
              {TEMPLE.name[locale]}
            </h1>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href="#timings"
                className="rounded-full bg-gold px-4 py-1.5 text-xs font-semibold text-maroon-dark shadow transition hover:bg-gold-soft sm:text-sm"
              >
                {t.todaysTimings}
              </a>
              <Link
                href={`/${locale}/gallery`}
                className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold ring-1 ring-white/50 transition hover:bg-white/20 sm:text-sm"
              >
                {t.navGallery}
              </Link>
              <Link
                href={`/${locale}/hanuman-chalisa`}
                className="rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-gold-soft ring-1 ring-gold/60 transition hover:bg-white/20 sm:text-sm"
              >
                {locale === "te" ? "హనుమాన్ చాలీసా" : "Hanuman Chalisa"}
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-[280px] overflow-hidden rounded-2xl ring-2 ring-gold/50 shadow-lg md:mx-0 md:w-[280px]">
            <div className="relative w-full" style={{ aspectRatio: "4 / 3" }}>
              <Image
                src={heroImage}
                alt={TEMPLE.name[locale]}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 280px"
                className="object-cover object-[center_20%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Timings (left) + Announcements scrolling notice board (right pane, top) */}
      <section id="timings" className="scroll-mt-36 bg-ivory py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <div className="lg:col-span-2">
              <SectionHeading title={t.todaysTimings} href={`/${locale}/poojas`} linkLabel={t.viewAll} />
              <TimingsSection locale={locale} hideTodayHeading />
            </div>

            {/* Right pane: vertical scrolling Announcements + Today's Panchangam */}
            <div className="space-y-5">
              <aside className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
                <div className="flex items-center justify-between bg-maroon px-4 py-3 text-white">
                  <span className="inline-flex items-center gap-2 text-sm font-bold">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-soft opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-gold" />
                    </span>
                    <Megaphone className="h-4 w-4 animate-pulse text-gold-soft" />
                    <span className="animate-pulse">{t.announcements}</span>
                  </span>
                  <Link
                    href={`/${locale}/announcements`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-gold-soft hover:text-white"
                  >
                    {t.viewAll} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className={announcements.length >= 3 ? "h-64 overflow-hidden px-4 py-3" : "px-4 py-3"}>
                  <div
                    className={
                      announcements.length >= 3
                        ? "announcement-vertical-track gap-3"
                        : "flex flex-col gap-3"
                    }
                  >
                    {(announcements.length >= 3
                      ? [...announcements, ...announcements]
                      : announcements
                    ).map((announcement, idx) => {
                      const todayIst = getTodayIstDateString();
                      const start = announcement.startDate;
                      const end = announcement.endDate;
                      const isToday =
                        Boolean(start) && start! <= todayIst && (end || start!) >= todayIst;
                      const dateLabel = start
                        ? end && end !== start
                          ? `${formatEventDate(start, locale)} – ${formatEventDate(end, locale)}`
                          : formatEventDate(start, locale)
                        : null;

                      return (
                        <Link
                          key={`${announcement.title.en}-${idx}`}
                          href={`/${locale}/announcements`}
                          className="block rounded-xl border border-sand/80 bg-ivory p-3 transition hover:border-gold"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <p className="text-sm font-bold text-maroon">
                              {announcement.title[locale]}
                            </p>
                            {isToday ? (
                              <span className="rounded-full bg-maroon px-2 py-0.5 text-[10px] font-bold text-gold-soft animate-pulse">
                                {locale === "te" ? "ఈరోజు" : "Today"}
                              </span>
                            ) : null}
                          </div>
                          {dateLabel ? (
                            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-stone-500">
                              <CalendarDays className="h-3 w-3 text-gold" />
                              {dateLabel}
                            </p>
                          ) : null}
                          <p className="mt-1 text-xs leading-relaxed text-stone-700">
                            {announcement.body[locale]}
                          </p>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </aside>

              <PanchangamCard data={panchangam} locale={locale} compact />
            </div>
          </div>
        </div>
      </section>

      {/* Festivals */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <SectionHeading
          title={t.upcomingFestivals}
          href={`/${locale}/festivals`}
          linkLabel={t.viewAll}
        />
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {festivals.map((festival) => (
            <li key={festival.slug}>
              <Link
                href={`/${locale}/festivals/${festival.slug}`}
                className="group flex h-full items-start gap-2.5 rounded-xl border border-sand bg-white p-3.5 shadow-sm transition hover:border-gold hover:bg-ivory/40"
              >
                <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2 text-sm font-bold text-stone-900 group-hover:text-maroon">
                    <span>{festival.name[locale]}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-maroon/50 transition group-hover:translate-x-0.5 group-hover:text-maroon" />
                  </span>
                  <span className="block text-xs text-stone-600">{festival.occasion[locale]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Gallery preview */}
      <section className="bg-ivory py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.featuredPhotos} href={`/${locale}/gallery`} linkLabel={t.viewAll} />
          <div className="grid gap-5 sm:grid-cols-2">
            {featuredDeities.map((deity) => (
              <Link
                key={deity.slug}
                href={`/${locale}/gallery`}
                className="group relative block w-full overflow-hidden rounded-2xl shadow-sm"
              >
                <div className="relative aspect-[16/9]">
                  <Image
                    src={deity.image!}
                    alt={deity.name[locale]}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover object-[center_25%] transition duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-maroon-dark/80 px-3 py-1 text-xs font-medium text-white backdrop-blur">
                  <Camera className="h-3.5 w-3.5" /> {deity.name[locale]}
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-sm text-stone-500">{t.photosSoon} {t.galleryNote}</p>
        </div>
      </section>

      {/* Videos + live */}
      <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <SectionHeading title={t.videosTitle} href={`/${locale}/videos`} linkLabel={t.viewAll} />
        <div className="grid gap-5 lg:grid-cols-2">
          <article className="w-full rounded-2xl border border-sand bg-white p-5 shadow-sm">
            <h3 className="flex flex-wrap items-center gap-2 font-serif text-base font-bold text-maroon">
              <Radio className="h-4 w-4 text-red-600" /> {t.liveDarshan}
              {live.effectivelyLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold uppercase text-white">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  Live
                </span>
              ) : null}
            </h3>
            {live.effectivelyLive && live.videoId ? (
              <div className="mt-3">
                <YoutubeEmbed
                  videoId={live.videoId}
                  type="video"
                  thumbnailUrl={`https://i.ytimg.com/vi/${live.videoId}/hqdefault.jpg`}
                  title={t.liveDarshan}
                />
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{t.noLive}</p>
                <a
                  href={TEMPLE.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-maroon px-4 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark"
                >
                  <PlayCircle className="h-4 w-4" /> {t.watchChannel}
                </a>
              </>
            )}
          </article>

          <article className="w-full rounded-2xl border border-sand bg-white p-5 shadow-sm">
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-maroon">
              <PlayCircle className="h-4 w-4 text-gold" /> {t.videosTitle}
            </h3>
            {featuredVideo ? (
              <div className="mt-3">
                <YoutubeEmbed
                  videoId={featuredVideo.videoId}
                  type={featuredVideo.type}
                  thumbnailUrl={featuredVideo.thumbnailUrl}
                  title={featuredVideo.title[locale]}
                />
                <p className="mt-2 text-sm font-semibold text-stone-900">{featuredVideo.title[locale]}</p>
              </div>
            ) : (
              <>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{t.noVideos}</p>
                <a
                  href={TEMPLE.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-2 rounded-full bg-maroon px-4 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark"
                >
                  <PlayCircle className="h-4 w-4" /> {t.watchChannel}
                </a>
              </>
            )}
          </article>
        </div>
      </section>

      {/* Donations */}
      <section className="bg-ivory py-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.donationTitle} href={`/${locale}/donations`} linkLabel={t.viewAll} />
          <DonationSection locale={locale} />
        </div>
      </section>
    </>
  );
}
