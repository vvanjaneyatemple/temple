import Image from "next/image";
import { notFound } from "next/navigation";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { getPublicDeities } from "@/lib/queries/public";
import { PageContainer, PageHeader } from "@/components/page-shell";

export const revalidate = 300;

export default async function DeitiesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];
  const deities = await getPublicDeities();

  return (
    <>
      <PageHeader title={t.deitiesTitle} />
      <PageContainer>
        <div className="grid gap-8 md:grid-cols-2">
          {deities.map((deity) => (
            <article
              key={deity.slug}
              className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm"
            >
              {deity.image ? (
                <div className="relative aspect-[4/5] max-h-[520px] w-full">
                  <Image
                    src={deity.image}
                    alt={deity.name[locale]}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover object-[center_22%]"
                  />
                  {deity.isMain ? (
                    <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-maroon-dark shadow">
                      {locale === "te" ? "ప్రధాన దేవత" : "Main Deity"}
                    </span>
                  ) : null}
                </div>
              ) : null}
              <div className="p-6">
                {!deity.image && deity.isMain ? (
                  <span className="mb-2 inline-block rounded-full bg-gold px-3 py-1 text-xs font-bold text-maroon-dark">
                    {locale === "te" ? "ప్రధాన దేవత" : "Main Deity"}
                  </span>
                ) : null}
                <h2 className="font-serif text-2xl font-bold text-maroon">{deity.name[locale]}</h2>
                <p className="mt-2 leading-relaxed text-stone-700">{deity.description[locale]}</p>
              </div>
            </article>
          ))}
        </div>
      </PageContainer>
    </>
  );
}
