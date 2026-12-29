import { notFound } from "next/navigation";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function PrivacyPage({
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
      <PageHeader title={t.privacyTitle} />
      <PageContainer>
        <p className="max-w-3xl leading-relaxed text-stone-700">{t.privacyText}</p>
      </PageContainer>
    </>
  );
}
