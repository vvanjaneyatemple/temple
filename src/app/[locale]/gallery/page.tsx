import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Camera } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { DEITIES } from "@/lib/sample-data";
import {
  getPublicGalleryAlbums,
  getPublicGalleryCategories,
} from "@/lib/queries/public-gallery";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function GalleryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];
  const { category } = await searchParams;

  const [categories, albums] = await Promise.all([
    getPublicGalleryCategories(),
    getPublicGalleryAlbums(category ?? null),
  ]);

  return (
    <>
      <PageHeader title={t.navGallery} subtitle={t.galleryNote} />
      <PageContainer>
        {albums.length > 0 ? (
          <>
            {categories.length > 1 ? (
              <div className="mb-5 flex flex-wrap gap-2">
                <Link
                  href={`/${locale}/gallery`}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                    !category
                      ? "bg-maroon text-white"
                      : "border border-sand bg-white text-stone-700 hover:border-maroon/40"
                  }`}
                >
                  {t.allCategories}
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/${locale}/gallery?category=${encodeURIComponent(cat.slug)}`}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                      category === cat.slug
                        ? "bg-maroon text-white"
                        : "border border-sand bg-white text-stone-700 hover:border-maroon/40"
                    }`}
                  >
                    {cat.name[locale]}
                  </Link>
                ))}
              </div>
            ) : null}

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {albums.map((album) => (
                <article key={album.id} className="w-full" style={{ maxWidth: "360px" }}>
                  <Link
                    href={`/${locale}/gallery/${album.slug}`}
                    className="group relative block w-full overflow-hidden rounded-2xl shadow-sm"
                    style={{ aspectRatio: "16 / 10" }}
                  >
                    {album.coverUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={album.coverUrl}
                        alt={album.name[locale]}
                        loading="lazy"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        className="absolute inset-0 transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-maroon to-maroon-dark text-white">
                        <Camera className="h-10 w-10" />
                      </span>
                    )}
                  </Link>
                  <h2 className="mt-2 font-serif text-base font-bold text-stone-900">
                    <Link
                      href={`/${locale}/gallery/${album.slug}`}
                      className="hover:text-maroon hover:underline"
                    >
                      {album.name[locale]}
                    </Link>
                  </h2>
                  <p className="mt-0.5 text-sm text-stone-500">
                    {[
                      album.categoryName?.[locale],
                      album.eventDate
                        ? new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-IN", {
                            dateStyle: "medium",
                            timeZone: "Asia/Kolkata",
                          }).format(new Date(`${album.eventDate}T00:00:00+05:30`))
                        : album.year
                          ? String(album.year)
                          : null,
                      `${album.photoCount} ${t.photosWord}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {album.description[locale] ? (
                    <p className="mt-1 line-clamp-2 text-sm text-stone-600">
                      {album.description[locale]}
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 className="font-serif text-xl font-bold text-maroon">{t.templePhotos}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {DEITIES.map((deity) => (
                <figure
                  key={deity.slug}
                  className="group relative w-full overflow-hidden rounded-2xl shadow-sm"
                  style={{ maxWidth: "360px" }}
                >
                  <div className="relative" style={{ aspectRatio: "16 / 10" }}>
                    <Image
                      src={deity.image}
                      alt={deity.name[locale]}
                      fill
                      sizes="360px"
                      className="object-cover object-[center_25%] transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <figcaption className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-maroon-dark/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
                    <Camera className="h-3.5 w-3.5" /> {deity.name[locale]}
                  </figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-4 text-sm text-stone-500">
              {t.noAlbums} {t.photosSoon}
            </p>
          </>
        )}
      </PageContainer>
    </>
  );
}
