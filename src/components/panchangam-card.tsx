import Link from "next/link";
import { ArrowRight, Clock, Moon, Sparkles, Sun, Sunrise, Sunset } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { formatEndTimeLabel, type PanchangamData } from "@/lib/panchangam";

export function PanchangamCard({
  data,
  locale,
  compact = false,
}: {
  data: PanchangamData;
  locale: Locale;
  compact?: boolean;
}) {
  const isTe = locale === "te";
  const todaySpecial = data.festival ?? data.special;
  const padX = compact ? "px-4" : "px-5";

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
      <div
        className={`flex items-start justify-between gap-2 bg-maroon text-white ${
          compact ? "px-4 py-3" : "px-5 py-3.5"
        }`}
      >
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 font-serif text-base font-bold">
            <Sun className="h-4 w-4 shrink-0 text-gold-soft" />
            {isTe ? "ఈరోజు పంచాంగం" : "Today's Panchangam"}
          </p>
          <p className="mt-1 text-xs font-medium text-gold-soft">
            {data.samvatsaram[locale]}
          </p>
          <p className="mt-0.5 text-[11px] text-white/80">
            {data.ayanam[locale]} · {data.rutu[locale]}
          </p>
          <p className="text-[11px] text-white/80">
            {data.masa[locale]} · {data.paksha[locale]} · {data.sanskritVaara[locale]}
          </p>
        </div>
        <Link
          href={`/${locale}/panchangam`}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold-soft ring-1 ring-gold/40 transition hover:bg-white/20"
        >
          {isTe ? "పూర్తి" : "Full"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {todaySpecial ? (
        <div
          className={`flex flex-wrap items-center gap-x-1.5 gap-y-1 border-b border-gold/30 bg-amber-50/80 ${padX} py-2 text-xs font-semibold text-maroon`}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-gold" />
          <span className="min-w-0">
            {isTe ? "నేటి విశేషం: " : "Today's Special: "}
            {todaySpecial[locale]}
          </span>
          {data.stotra ? (
            <Link
              href={`/${locale}/panchangam#stotra`}
              className="inline-flex shrink-0 items-center gap-1 underline decoration-gold underline-offset-2 transition hover:text-maroon-dark"
            >
              {isTe ? "స్తోత్రం చదవండి" : "Read Stotra"}
              <ArrowRight className="h-3 w-3" />
            </Link>
          ) : null}
        </div>
      ) : null}

      <dl className="divide-y divide-sand/80 text-sm">
        <div className={`flex items-baseline justify-between gap-3 ${padX} py-2.5`}>
          <dt className="flex shrink-0 items-center gap-1.5 text-stone-500">
            <Moon className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "తిథి" : "Tithi"}
          </dt>
          <dd className="text-right">
            <span className="font-serif font-bold text-maroon">{data.tithi[locale]}</span>
            {data.tithiEndTime ? (
              <span className="ml-1.5 text-xs text-stone-500">
                {formatEndTimeLabel(data.tithiEndTime, locale)}
              </span>
            ) : null}
          </dd>
        </div>

        <div className={`flex items-baseline justify-between gap-3 ${padX} py-2.5`}>
          <dt className="flex shrink-0 items-center gap-1.5 text-stone-500">
            <Sparkles className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "నక్షత్రం" : "Nakshatra"}
          </dt>
          <dd className="text-right">
            <span className="font-serif font-bold text-maroon">{data.nakshatra[locale]}</span>
            {data.nakshatraEndTime ? (
              <span className="ml-1.5 text-xs text-stone-500">
                {formatEndTimeLabel(data.nakshatraEndTime, locale)}
              </span>
            ) : null}
          </dd>
        </div>

        <div className={`flex items-center justify-between gap-3 ${padX} py-2.5`}>
          <dt className="flex shrink-0 items-center gap-1.5 text-stone-500">
            <Sunrise className="h-3.5 w-3.5 text-gold" />
            {isTe ? "సూర్యోదయం" : "Sunrise"}
          </dt>
          <dd className="whitespace-nowrap font-semibold text-stone-900">{data.sunrise}</dd>
        </div>

        <div className={`flex items-center justify-between gap-3 ${padX} py-2.5`}>
          <dt className="flex shrink-0 items-center gap-1.5 text-stone-500">
            <Sunset className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "సూర్యాస్తమయం" : "Sunset"}
          </dt>
          <dd className="whitespace-nowrap font-semibold text-stone-900">{data.sunset}</dd>
        </div>

        <div className={`flex items-center justify-between gap-3 ${padX} py-2.5`}>
          <dt className="flex shrink-0 items-center gap-1.5 text-stone-500">
            <Clock className="h-3.5 w-3.5 text-maroon" />
            {isTe ? "రాహుకాలం" : "Rahu Kalam"}
          </dt>
          <dd className="whitespace-nowrap font-semibold text-maroon">{data.rahuKalam}</dd>
        </div>
      </dl>

      <div
        className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-sand/80 bg-ivory/50 ${padX} py-2 text-xs text-stone-600`}
      >
        <span>
          {isTe ? "యోగం" : "Yoga"}:{" "}
          <strong className="font-semibold text-stone-800">{data.yoga[locale]}</strong>
        </span>
        <span>
          {isTe ? "అభిజిత్" : "Abhijit"}:{" "}
          <strong className="font-semibold text-stone-800">{data.abhijitMuhurtham}</strong>
        </span>
      </div>

      {data.notes ? (
        <div className={`border-t border-sand/80 ${padX} py-2 text-xs text-stone-700`}>
          {data.notes[locale]}
        </div>
      ) : null}
    </div>
  );
}
