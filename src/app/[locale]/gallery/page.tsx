import Image from "next/image";
import { notFound } from "next/navigation";
import { Camera } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { DEITIES } from "@/lib/sample-data";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function GalleryPage({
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
      <PageHeader title={t.navGallery} subtitle={t.galleryNote} />
      <PageContainer>
        <div className="grid gap-4 sm:grid-cols-2">
          {DEITIES.map((deity) => (
            <figure
              key={deity.slug}
              className="group relative overflow-hidden rounded-2xl shadow-sm"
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
              <figcaption className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-maroon-dark/80 px-3 py-1.5 text-sm font-medium text-white backdrop-blur">
                <Camera className="h-4 w-4" /> {deity.name[locale]}
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-6 text-sm text-stone-500">{t.photosSoon}</p>
      </PageContainer>
    </>
  );
}
