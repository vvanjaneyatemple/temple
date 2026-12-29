import { notFound } from "next/navigation";
import { Megaphone } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { getPublicAnnouncements } from "@/lib/queries/public";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function AnnouncementsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];
  const announcements = await getPublicAnnouncements();

  return (
    <>
      <PageHeader title={t.navAnnouncements} />
      <PageContainer>
        <div className="grid max-w-4xl gap-4">
          {announcements.map((announcement) => (
            <article
              key={announcement.title.en}
              className="rounded-2xl border border-sand bg-white p-6 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Megaphone className="h-5 w-5 text-gold" />
                <h2 className="font-serif text-lg font-bold text-stone-900">
                  {announcement.title[locale]}
                </h2>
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
      </PageContainer>
    </>
  );
}
