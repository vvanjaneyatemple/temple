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
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-serif text-2xl font-bold text-maroon sm:text-3xl">{title}</h2>
        <div className="mt-2 h-1 w-16 rounded-full bg-gold" />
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
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-maroon-dark text-white">
        <Image
          src="/images/hanuman.jpg"
          alt={TEMPLE.name[locale]}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_28%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-maroon-dark/90 via-maroon-dark/25 to-transparent" />
        <div className="relative mx-auto flex min-h-[420px] max-w-6xl flex-col items-center justify-end px-4 pb-14 pt-28 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold-soft">
            {t.heroSubtitle}
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl font-bold leading-tight drop-shadow sm:text-5xl">
            {TEMPLE.name[locale]}
          </h1>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href="#timings"
              className="rounded-full bg-gold px-6 py-2.5 font-semibold text-maroon-dark shadow transition hover:bg-gold-soft"
            >
              {t.todaysTimings}
            </a>
            <Link
              href={`/${locale}/gallery`}
              className="rounded-full bg-white/10 px-6 py-2.5 font-semibold ring-1 ring-white/60 backdrop-blur transition hover:bg-white/20"
            >
              {t.navGallery}
            </Link>
          </div>
        </div>
      </section>

      {/* Welcome */}
      <section className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6">
        <h2 className="font-serif text-3xl font-bold text-maroon">{t.welcomeTitle}</h2>
        <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-gold" />
        <p className="mt-5 text-lg leading-relaxed text-stone-700">{t.welcomeText}</p>
      </section>

      {/* Timings */}
      <section id="timings" className="scroll-mt-36 bg-ivory py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.todaysTimings} href={`/${locale}/poojas`} linkLabel={t.viewAll} />
          <TimingsSection locale={locale} />
        </div>
      </section>

      {/* Festivals */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading
          title={t.upcomingFestivals}
          href={`/${locale}/festivals`}
          linkLabel={t.viewAll}
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {festivals.map((festival) => (
            <article
              key={festival.slug}
              className="rounded-2xl border border-sand bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow"
            >
              <span className="inline-flex rounded-full bg-sand p-2.5 text-maroon">
                <CalendarDays className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-serif text-lg font-bold text-stone-900">
                {festival.name[locale]}
              </h3>
              <p className="mt-1 text-sm text-stone-600">{festival.occasion[locale]}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Announcements */}
      <section className="bg-ivory py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading
            title={t.announcements}
            href={`/${locale}/announcements`}
            linkLabel={t.viewAll}
          />
          <div className="grid gap-4 md:grid-cols-2">
            {announcements.map((announcement) => (
              <article
                key={announcement.title.en}
                className="rounded-2xl border border-sand bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <Megaphone className="h-5 w-5 text-gold" />
                  <h3 className="font-serif text-lg font-bold text-stone-900">
                    {announcement.title[locale]}
                  </h3>
                  {announcement.isSample ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                      {t.sample}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 leading-relaxed text-stone-700">{announcement.body[locale]}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Deities */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading title={t.deitiesTitle} href={`/${locale}/deities`} linkLabel={t.viewAll} />
        <div className="grid gap-6 sm:grid-cols-2">
          {DEITIES.map((deity) => (
            <article
              key={deity.slug}
              className="group overflow-hidden rounded-2xl border border-sand bg-white shadow-sm"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <Image
                  src={deity.image}
                  alt={deity.name[locale]}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover object-[center_25%] transition duration-500 group-hover:scale-105"
                />
                {deity.isMain ? (
                  <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-maroon-dark shadow">
                    {locale === "te" ? "ప్రధాన దేవత" : "Main Deity"}
                  </span>
                ) : null}
              </div>
              <div className="p-5">
                <h3 className="font-serif text-xl font-bold text-maroon">{deity.name[locale]}</h3>
                <p className="mt-1 text-stone-600">{deity.description[locale]}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Gallery preview */}
      <section className="bg-ivory py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.featuredPhotos} href={`/${locale}/gallery`} linkLabel={t.viewAll} />
          <div className="grid gap-4 sm:grid-cols-2">
            {DEITIES.map((deity) => (
              <Link
                key={deity.slug}
                href={`/${locale}/gallery`}
                className="group relative block overflow-hidden rounded-2xl shadow-sm"
              >
                <div className="relative aspect-[16/10]">
                  <Image
                    src={deity.image}
                    alt={deity.name[locale]}
                    fill
                    sizes="(max-width: 640px) 100vw, 50vw"
                    className="object-cover object-[center_25%] transition duration-500 group-hover:scale-105"
                  />
                </div>
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-maroon-dark/80 px-3 py-1.5 text-sm font-medium text-white backdrop-blur">
                  <Camera className="h-4 w-4" /> {deity.name[locale]}
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-stone-500">{t.photosSoon} {t.galleryNote}</p>
        </div>
      </section>

      {/* Videos + live */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading title={t.videosTitle} href={`/${locale}/videos`} linkLabel={t.viewAll} />
        <div className="grid gap-6 lg:grid-cols-2">
          <article className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
            <h3 className="flex flex-wrap items-center gap-2 font-serif text-xl font-bold text-maroon">
              <Radio className="h-5 w-5 text-red-600" /> {t.liveDarshan}
              {live.effectivelyLive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-bold uppercase text-white">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                  Live
                </span>
              ) : null}
            </h3>
            {live.effectivelyLive && live.videoId ? (
              <div className="mt-4">
                <YoutubeEmbed
                  videoId={live.videoId}
                  type="video"
                  thumbnailUrl={`https://i.ytimg.com/vi/${live.videoId}/hqdefault.jpg`}
                  title={t.liveDarshan}
                />
              </div>
            ) : (
              <>
                <p className="mt-3 leading-relaxed text-stone-600">{t.noLive}</p>
                <a
                  href={TEMPLE.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark"
                >
                  <PlayCircle className="h-4 w-4" /> {t.watchChannel}
                </a>
              </>
            )}
          </article>

          <article className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
              <PlayCircle className="h-5 w-5 text-gold" /> {t.videosTitle}
            </h3>
            {featuredVideo ? (
              <div className="mt-4">
                <YoutubeEmbed
                  videoId={featuredVideo.videoId}
                  type={featuredVideo.type}
                  thumbnailUrl={featuredVideo.thumbnailUrl}
                  title={featuredVideo.title[locale]}
                />
                <p className="mt-2 font-semibold text-stone-900">{featuredVideo.title[locale]}</p>
              </div>
            ) : (
              <>
                <p className="mt-3 leading-relaxed text-stone-600">{t.noVideos}</p>
                <a
                  href={TEMPLE.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark"
                >
                  <PlayCircle className="h-4 w-4" /> {t.watchChannel}
                </a>
              </>
            )}
          </article>
        </div>
      </section>

      {/* Donations */}
      <section className="bg-ivory py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <SectionHeading title={t.donationTitle} href={`/${locale}/donations`} linkLabel={t.viewAll} />
          <DonationSection locale={locale} />
        </div>
      </section>

      {/* Contact */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <SectionHeading title={t.contactTitle} href={`/${locale}/contact`} linkLabel={t.viewAll} />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="flex items-start gap-3 rounded-2xl border border-sand bg-white p-5 shadow-sm">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {locale === "te" ? "చిరునామా" : "Address"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-stone-700">
                {TEMPLE.addressLines.join(" ")}
              </p>
            </div>
          </div>
          <a
            href={TEMPLE.phoneHref}
            className="flex items-start gap-3 rounded-2xl border border-sand bg-white p-5 shadow-sm transition hover:border-gold"
          >
            <Phone className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {locale === "te" ? "ఫోన్" : "Phone"}
              </p>
              <p className="mt-1 text-sm font-semibold text-stone-900">{TEMPLE.phoneDisplay}</p>
            </div>
          </a>
          <a
            href={`mailto:${TEMPLE.email}`}
            className="flex items-start gap-3 rounded-2xl border border-sand bg-white p-5 shadow-sm transition hover:border-gold"
          >
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                {locale === "te" ? "ఇమెయిల్" : "Email"}
              </p>
              <p className="mt-1 break-words text-sm font-semibold text-stone-900">
                {TEMPLE.email}
              </p>
            </div>
          </a>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={TEMPLE.mapUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark"
          >
            <MapPin className="h-4 w-4" /> {t.viewMap}
          </a>
          <Link
            href={`/${locale}/donations`}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 font-semibold text-maroon-dark transition hover:bg-gold-soft"
          >
            <HeartHandshake className="h-4 w-4" /> {t.donate}
          </Link>
        </div>
      </section>
    </>
  );
}
