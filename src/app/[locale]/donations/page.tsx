import { notFound } from "next/navigation";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { DonationSection } from "@/components/donation-section";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function DonationsPage({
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
      <PageHeader title={t.donationTitle} subtitle={t.donationNote} />
      <PageContainer>
        <DonationSection locale={locale} />
      </PageContainer>
    </>
  );
}
