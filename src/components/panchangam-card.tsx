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

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
      <div
        className={`flex items-center justify-between gap-2 bg-maroon text-white ${
          compact ? "px-4 py-3" : "px-5 py-3.5"
        }`}
      >
        <div className="flex min-w-0 items-center gap-2">
          <Sun className="h-4 w-4 shrink-0 text-gold-soft" />
          <div className="min-w-0">
            <p className="truncate font-serif text-sm font-bold sm:text-base">
              {isTe ? "ఈరోజు పంచాంగం" : "Today's Panchangam"}
            </p>
            <p className="truncate text-[11px] text-white/80">
              {data.samvatsaram[locale]} · {data.ayanam[locale]}
            </p>
            <p className="truncate text-[11px] text-gold-soft/90">
              {data.masa[locale]} · {data.paksha[locale]} · {data.sanskritVaara[locale]}
            </p>
          </div>
        </div>
        <Link
          href={`/${locale}/panchangam`}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-gold-soft transition hover:text-white"
        >
          {isTe ? "పూర్తి" : "Full"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {todaySpecial ? (
        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 border-b border-gold/30 bg-amber-50/80 px-4 py-2 text-xs font-semibold text-maroon">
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

      <div
        className={
          compact
            ? "grid grid-cols-2 gap-2.5 p-3.5"
            : "grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-4"
        }
      >
        <div className="rounded-xl border border-sand/80 bg-ivory p-2.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-stone-500">
            <Moon className="h-3 w-3 text-maroon" />
            {isTe ? "తిథి" : "Tithi"}
          </p>
          <p className="mt-0.5 font-serif text-sm font-bold text-maroon">
            {data.tithi[locale]}
          </p>
          {data.tithiEndTime ? (
            <p className="mt-0.5 text-[11px] text-stone-500">
              {formatEndTimeLabel(data.tithiEndTime, locale)}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-sand/80 bg-ivory p-2.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-stone-500">
            <Sparkles className="h-3 w-3 text-maroon" />
            {isTe ? "నక్షత్రం" : "Nakshatra"}
          </p>
          <p className="mt-0.5 font-serif text-sm font-bold text-maroon">
            {data.nakshatra[locale]}
          </p>
          {data.nakshatraEndTime ? (
            <p className="mt-0.5 text-[11px] text-stone-500">
              {formatEndTimeLabel(data.nakshatraEndTime, locale)}
            </p>
          ) : null}
        </div>

        <div className="rounded-xl border border-sand/80 bg-ivory p-2.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-stone-500">
            <Sunrise className="h-3 w-3 text-maroon" />
            {isTe ? "సూర్యోదయం / అస్త." : "Sun Rise / Set"}
          </p>
          <div className="mt-1 space-y-0.5 text-xs font-semibold text-stone-800">
            <p className="flex items-center gap-1">
              <Sunrise className="h-3 w-3 text-gold" />
              {data.sunrise}
            </p>
            <p className="flex items-center gap-1">
              <Sunset className="h-3 w-3 text-maroon" />
              {data.sunset}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-sand/80 bg-ivory p-2.5">
          <p className="flex items-center gap-1 text-[11px] font-semibold text-stone-500">
            <Clock className="h-3 w-3 text-maroon" />
            {isTe ? "రాహుకాలం" : "Rahu Kalam"}
          </p>
          <p className="mt-0.5 text-xs font-bold leading-snug text-maroon">{data.rahuKalam}</p>
          <p className="mt-0.5 text-[10px] text-stone-500">
            {isTe ? "యోగం" : "Yoga"}: {data.yoga[locale]}
          </p>
        </div>
      </div>

      {data.notes ? (
        <div className="border-t border-sand/80 bg-ivory/60 px-4 py-2 text-xs text-stone-700">
          {data.notes[locale]}
        </div>
      ) : null}
    </div>
  );
}
