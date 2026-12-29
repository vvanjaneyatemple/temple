import { notFound } from "next/navigation";
import { isLocale, ui, type Locale } from "@/lib/i18n";
import { DEFAULT_POOJA_COSTS, type PoojaCostItem } from "@/lib/sample-data";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { PageContainer, PageHeader } from "@/components/page-shell";
import { TimingsSection } from "@/components/timings-section";

export const revalidate = 300;

async function getPoojaCosts(): Promise<PoojaCostItem[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data } = await supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "pooja_seva_costs")
      .eq("language", "all")
      .eq("is_public", true)
      .is("deleted_at", null)
      .maybeSingle();
    const items = (data?.setting_value as { items?: PoojaCostItem[] } | null)?.items;
    if (items && items.length > 0) return items;
  } catch {
    // fallback to defaults
  }
  return DEFAULT_POOJA_COSTS;
}

export default async function PoojasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = ui[locale];
  const costs = await getPoojaCosts();

  return (
    <>
      <PageHeader title={t.navPoojas} subtitle={t.todaysTimings} />
      <PageContainer>
        <div className="space-y-8">
          <TimingsSection locale={locale} />

          {/* Pooja & Seva Cost Table */}
          <section className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
            <div className="border-b border-sand bg-maroon px-5 py-3.5 text-white">
              <h2 className="font-serif text-lg font-bold">
                {locale === "te" ? "పూజలు & సేవా రుసుములు" : "Pooja & Seva Offerings"}
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-sand bg-ivory text-xs uppercase tracking-wide text-stone-600">
                  <tr>
                    <th className="px-5 py-3 font-semibold">
                      {locale === "te" ? "పూజ / సేవ" : "Pooja / Seva"}
                    </th>
                    <th className="px-5 py-3 font-semibold">
                      {locale === "te" ? "వివరాలు" : "Details"}
                    </th>
                    <th className="px-5 py-3 text-right font-semibold">
                      {locale === "te" ? "రుసుము (₹)" : "Amount (₹)"}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/70">
                  {costs.map((item, idx) => (
                    <tr key={`${item.nameEn}-${idx}`} className="hover:bg-ivory/60">
                      <td className="px-5 py-3 font-semibold text-stone-900">
                        {locale === "te" ? item.nameTe : item.nameEn}
                      </td>
                      <td className="px-5 py-3 text-stone-600">
                        {(locale === "te" ? item.noteTe : item.noteEn) || "—"}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-maroon">
                        ₹{item.amount}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </PageContainer>
    </>
  );
}
