import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Search } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { getPublicGalleryAlbum } from "@/lib/queries/public-gallery";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { GalleryLightbox } from "@/components/gallery-lightbox";

export default async function GalleryAlbumPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];
  const { q } = await searchParams;

  const result = await getPublicGalleryAlbum(slug, q ?? null);
  if (!result) notFound();
  const { album, images } = result;

  const subtitle = [
    album.categoryName?.[locale],
    album.eventDate
      ? new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-IN", {
          dateStyle: "medium",
          timeZone: "Asia/Kolkata",
        }).format(new Date(`${album.eventDate}T00:00:00+05:30`))
      : album.year
        ? String(album.year)
        : null,
    album.description[locale] || null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <PageHeader title={album.name[locale]} subtitle={subtitle || t.galleryNote} />
      <PageContainer>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/${locale}/gallery`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> {t.backToGallery}
          </Link>
          <form method="get" className="flex items-center gap-2">
            <input
              name="q"
              defaultValue={q ?? ""}
              placeholder={t.searchPhotos}
              className="w-52 rounded-full border border-sand bg-white px-3.5 py-1.5 text-sm text-stone-900"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-maroon-dark"
            >
              <Search className="h-4 w-4" /> {t.search}
            </button>
          </form>
        </div>

        <p className="mb-4 text-sm text-stone-500">
          {images.length} {t.photosWord}
        </p>

        {images.length > 0 ? (
          <GalleryLightbox images={images} locale={locale} />
        ) : (
          <p className="text-stone-600">{t.noPhotos}</p>
        )}
      </PageContainer>
    </>
  );
}
