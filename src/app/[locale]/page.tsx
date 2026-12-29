import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Camera,
  HeartHandshake,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  PlayCircle,
  Radio,
} from "lucide-react";
import { notFound } from "next/navigation";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { DEITIES, TEMPLE } from "@/lib/sample-data";
import {
  getPublicAnnouncements,
  getPublicFestivals,
  getPublicLiveStatus,
  getPublicVideos,
} from "@/lib/queries/public";
import { DonationSection } from "@/components/donation-section";
import { YoutubeEmbed } from "@/components/youtube-embed";
import { TimingsSection } from "@/components/timings-section";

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
  const [announcements, festivals, videos, live] = await Promise.all([
    getPublicAnnouncements(),
    getPublicFestivals(),
    getPublicVideos(),
    getPublicLiveStatus(),
  ]);
  const featuredVideo = videos.find((video) => video.isFeatured) ?? videos[0];

  return (
    <>
      {/* Hero — clean split layout with no text over the deity */}
      <section className="bg-maroon-dark text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:py-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft">
              {t.heroSubtitle}
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">
              {TEMPLE.name[locale]}
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
              {t.welcomeText}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="#timings"
                className="rounded-full bg-gold px-5 py-2 text-sm font-semibold text-maroon-dark shadow transition hover:bg-gold-soft"
              >
                {t.todaysTimings}
              </a>
              <Link
                href={`/${locale}/gallery`}
                className="rounded-full bg-white/10 px-5 py-2 text-sm font-semibold ring-1 ring-white/50 transition hover:bg-white/20"
              >
                {t.navGallery}
              </Link>
            </div>
          </div>

          <div className="mx-auto w-full max-w-sm overflow-hidden rounded-2xl ring-2 ring-gold/50 shadow-lg">
            <div className="relative w-full" style={{ aspectRatio: "4 / 3" }}>
              <Image
                src="/images/hanuman.jpg"
                alt={TEMPLE.name[locale]}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 384px"
                className="object-cover object-[center_20%]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Timings */}
      <section id="timings" className="scroll-mt-36 bg-ivory py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.todaysTimings} href={`/${locale}/poojas`} linkLabel={t.viewAll} />
          <TimingsSection locale={locale} hideTodayHeading />
        </div>
      </section>

      {/* Festivals — compact list rows instead of big cards */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <SectionHeading
          title={t.upcomingFestivals}
          href={`/${locale}/festivals`}
          linkLabel={t.viewAll}
        />
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {festivals.map((festival) => (
            <li
              key={festival.slug}
              className="flex items-start gap-3 border-b border-sand py-3"
            >
              <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span className="min-w-0">
                <span className="block text-sm font-bold text-stone-900">
                  {festival.name[locale]}
                </span>
                <span className="block text-sm text-stone-600">{festival.occasion[locale]}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Announcements */}
      <section className="bg-ivory py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            title={t.announcements}
            href={`/${locale}/announcements`}
            linkLabel={t.viewAll}
          />
          <div className="grid gap-3 md:grid-cols-2">
            {announcements.map((announcement) => (
              <article
                key={announcement.title.en}
                className="rounded-2xl border border-sand bg-white p-4 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Megaphone className="h-4 w-4 shrink-0 text-gold" />
                  <h3 className="font-serif text-base font-bold text-stone-900">
                    {announcement.title[locale]}
                  </h3>
                  {announcement.isSample ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {t.sample}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-700">
                  {announcement.body[locale]}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery preview — small thumbnails */}
      <section className="bg-ivory py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.featuredPhotos} href={`/${locale}/gallery`} linkLabel={t.viewAll} />
          <div className="grid gap-4 sm:grid-cols-2">
            {DEITIES.map((deity) => (
              <Link
                key={deity.slug}
                href={`/${locale}/gallery`}
                style={{ maxWidth: "360px" }}
                className="group relative block w-full overflow-hidden rounded-2xl shadow-sm"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={deity.image}
                    alt={deity.name[locale]}
                    fill
                    sizes="360px"
                    className="object-cover object-[center_25%] transition duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-maroon-dark/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
                  <Camera className="h-3.5 w-3.5" /> {deity.name[locale]}
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-3 text-sm text-stone-500">{t.photosSoon} {t.galleryNote}</p>
        </div>
      </section>

      {/* Videos + live */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <SectionHeading title={t.videosTitle} href={`/${locale}/videos`} linkLabel={t.viewAll} />
        <div className="grid gap-4 lg:grid-cols-2">
          <article className="w-full rounded-2xl border border-sand bg-white p-4 shadow-sm" style={{ maxWidth: "460px" }}>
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
              <div className="mt-3" style={{ maxWidth: "360px" }}>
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

          <article className="w-full rounded-2xl border border-sand bg-white p-4 shadow-sm" style={{ maxWidth: "460px" }}>
            <h3 className="flex items-center gap-2 font-serif text-base font-bold text-maroon">
              <PlayCircle className="h-4 w-4 text-gold" /> {t.videosTitle}
            </h3>
            {featuredVideo ? (
              <div className="mt-3" style={{ maxWidth: "360px" }}>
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
      <section className="bg-ivory py-8">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.donationTitle} href={`/${locale}/donations`} linkLabel={t.viewAll} />
          <DonationSection locale={locale} />
        </div>
      </section>

      {/* Contact */}
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <SectionHeading title={t.contactTitle} />
        <div className="grid gap-6 rounded-2xl border border-sand bg-white p-5 shadow-sm md:grid-cols-[1.4fr_1fr] md:items-center md:p-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ivory text-maroon">
              <MapPin className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {locale === "te" ? "చిరునామా" : "Address"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-stone-800">
                {TEMPLE.addressLines.join(" ")}
              </p>
              <a
                href={TEMPLE.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-maroon-dark"
              >
                <MapPin className="h-3.5 w-3.5" /> {t.viewMap}
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-sand pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <a
              href={TEMPLE.phoneHref}
              className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-ivory"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ivory text-maroon">
                <Phone className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  {locale === "te" ? "ఫోన్" : "Phone"}
                </p>
                <p className="text-sm font-semibold text-stone-900">{TEMPLE.phoneDisplay}</p>
              </div>
            </a>
            <a
              href={`mailto:${TEMPLE.email}`}
              className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-ivory"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ivory text-maroon">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                  {locale === "te" ? "ఇమెయిల్" : "Email"}
                </p>
                <p className="break-words text-sm font-semibold text-stone-900">{TEMPLE.email}</p>
              </div>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
