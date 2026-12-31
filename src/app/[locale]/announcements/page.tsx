import { notFound } from "next/navigation";
import { CalendarDays, Megaphone } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { getPublicAnnouncements } from "@/lib/queries/public";
import { getTodayIstDateString } from "@/lib/panchangam";
import { PageContainer, PageHeader } from "@/components/page-shell";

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
  const todayIst = getTodayIstDateString();

  return (
    <>
      <PageHeader title={t.navAnnouncements} />
      <PageContainer>
        <div className="grid max-w-4xl gap-4">
          {announcements.map((announcement, idx) => {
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
              <article
                key={`${announcement.title.en}-${idx}`}
                className="rounded-2xl border border-sand bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Megaphone className="h-5 w-5 animate-pulse text-gold" />
                    <h2 className="font-serif text-lg font-bold text-stone-900">
                      {announcement.title[locale]}
                    </h2>
                    {isToday ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-maroon px-2.5 py-0.5 text-[11px] font-bold text-gold-soft animate-pulse">
                        {locale === "te" ? "ఈరోజు" : "Today"}
                      </span>
                    ) : null}
                    {announcement.isSample ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        {t.sample}
                      </span>
                    ) : null}
                  </div>
                  {dateLabel ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-3 py-1 text-xs font-semibold text-maroon ring-1 ring-sand">
                      <CalendarDays className="h-3.5 w-3.5 text-gold" />
                      {dateLabel}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 leading-relaxed text-stone-700">{announcement.body[locale]}</p>
              </article>
            );
          })}
        </div>
      </PageContainer>
    </>
  );
}
