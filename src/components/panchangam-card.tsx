import Link from "next/link";
import { ArrowRight, Clock, Moon, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { formatEndTimeLabel, type PanchangamData } from "@/lib/panchangam";

export function PanchangamCard({
  data,
  locale,
}: {
  data: PanchangamData;
  locale: Locale;
}) {
  const isTe = locale === "te";

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sand bg-gradient-to-r from-maroon to-maroon-dark px-5 py-3.5 text-white">
        <div className="flex items-center gap-2.5">
          <Sun className="h-5 w-5 text-gold-soft" />
          <div>
            <p className="font-serif text-base font-bold sm:text-lg">
              {isTe ? "ఈరోజు పంచాంగం" : "Today's Panchangam"}
            </p>
            <p className="text-xs text-white/80">
              {data.formattedDate[locale]} · {data.vaara[locale]} ·{" "}
              {isTe ? "హైదరాబాద్" : "Hyderabad"}
            </p>
          </div>
        </div>
        <Link
          href={`/${locale}/panchangam`}
          className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-gold-soft ring-1 ring-gold/40 transition hover:bg-white/20"
        >
          {isTe ? "పూర్తి పంచాంగం" : "Full Panchangam"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {data.festival ? (
        <div className="flex items-center gap-2 border-b border-gold/30 bg-amber-50/80 px-5 py-2.5 text-sm font-semibold text-maroon">
          <Sparkles className="h-4 w-4 shrink-0 text-gold" />
          <span>{data.festival[locale]}</span>
        </div>
      ) : null}

      <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-sand/80 bg-ivory p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
            <Moon className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "తిథి & పక్షం" : "Tithi & Paksha"}
          </p>
          <p className="mt-1 font-serif text-base font-bold text-maroon">
            {data.tithi[locale]}
          </p>
          <p className="mt-0.5 text-xs text-stone-600">
            {data.masa[locale]} · {data.paksha[locale]}
          </p>
          {data.tithiEndTime ? (
            <p className="mt-1 text-[11px] text-stone-500">
              {formatEndTimeLabel(data.tithiEndTime, locale)}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-sand/80 bg-ivory p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
            <Sparkles className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "నక్షత్రం" : "Nakshatra"}
          </p>
          <p className="mt-1 font-serif text-base font-bold text-maroon">
            {data.nakshatra[locale]}
          </p>
          <p className="mt-0.5 text-xs text-stone-600">
            {isTe ? "యోగం" : "Yoga"}: {data.yoga[locale]}
          </p>
          {data.nakshatraEndTime ? (
            <p className="mt-1 text-[11px] text-stone-500">
              {formatEndTimeLabel(data.nakshatraEndTime, locale)}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-sand/80 bg-ivory p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
            <Sunrise className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "సూర్యోదయం / అస్తమయం" : "Sunrise / Sunset"}
          </p>
          <div className="mt-1.5 space-y-1 text-sm font-semibold text-stone-800">
            <p className="flex items-center gap-1.5">
              <Sunrise className="h-3.5 w-3.5 text-gold" />
              {data.sunrise}
            </p>
            <p className="flex items-center gap-1.5">
              <Sunset className="h-3.5 w-3.5 text-maroon" />
              {data.sunset}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-sand/80 bg-ivory p-3.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">
            <Clock className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "రాహుకాలం" : "Rahu Kalam"}
          </p>
          <p className="mt-1 font-serif text-base font-bold text-maroon">{data.rahuKalam}</p>
          <p className="mt-1 text-xs text-stone-600">
            {isTe ? "అభిజిత్" : "Abhijit"}: {data.abhijitMuhurtham}
          </p>
        </div>
      </div>

      {data.notes ? (
        <div className="border-t border-sand/80 bg-ivory/60 px-5 py-2.5 text-xs text-stone-700">
          {data.notes[locale]}
        </div>
      ) : null}
    </div>
  );
}
