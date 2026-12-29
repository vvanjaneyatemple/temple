import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";
import { PageContainer, PageHeader } from "@/components/page-shell";

export default async function ContactPage({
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
      <PageHeader title={t.navContact} subtitle={TEMPLE.name[locale]} />
      <PageContainer>
        <div className="grid max-w-5xl gap-4 md:grid-cols-3">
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
        <a
          href={TEMPLE.mapUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 font-semibold text-white transition hover:bg-maroon-dark"
        >
          <MapPin className="h-4 w-4" /> {t.viewMap}
        </a>
      </PageContainer>
    </>
  );
}
