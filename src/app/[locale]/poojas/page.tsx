import { notFound } from "next/navigation";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { TimingsSection } from "@/components/timings-section";

export default async function PoojasPage({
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
      <PageHeader title={t.navPoojas} subtitle={t.todaysTimings} />
      <PageContainer>
        <TimingsSection locale={locale} />
      </PageContainer>
    </>
  );
}
