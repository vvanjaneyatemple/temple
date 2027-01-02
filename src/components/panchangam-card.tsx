import Link from "next/link";
import { ArrowRight, Clock, Moon, Sparkles, Sun, Sunrise } from "lucide-react";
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

  const rows: Array<{
    icon: React.ReactNode;
    label: string;
    value: React.ReactNode;
    sub?: string | null;
  }> = [
    {
      icon: <Moon className="h-3.5 w-3.5 text-maroon" />,
      label: isTe ? "తిథి" : "Tithi",
      value: data.tithi[locale],
      sub: formatEndTimeLabel(data.tithiEndTime, locale) || null,
    },
    {
      icon: <Sparkles className="h-3.5 w-3.5 text-maroon" />,
      label: isTe ? "నక్షత్రం" : "Nakshatra",
      value: data.nakshatra[locale],
      sub: formatEndTimeLabel(data.nakshatraEndTime, locale) || null,
    },
    {
      icon: <Sunrise className="h-3.5 w-3.5 text-maroon" />,
      label: isTe ? "సూర్యోదయం / అస్తమయం" : "Sunrise / Sunset",
      value: `${data.sunrise} / ${data.sunset}`,
    },
    {
      icon: <Clock className="h-3.5 w-3.5 text-maroon" />,
      label: isTe ? "రాహుకాలం" : "Rahu Kalam",
      value: data.rahuKalam,
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
      <div
        className={`flex items-start justify-between gap-2 bg-maroon text-white ${
          compact ? "px-4 py-3" : "px-5 py-3.5"
        }`}
      >
        <div className="flex min-w-0 items-start gap-2.5">
          <Sun className="mt-0.5 h-5 w-5 shrink-0 text-gold-soft" />
          <div className="min-w-0">
            <p className="font-serif text-base font-bold sm:text-lg">
              {isTe ? "ఈరోజు పంచాంగం" : "Today's Panchangam"}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-white/85">
              {data.samvatsaram[locale]} · {data.ayanam[locale]} · {data.rutu[locale]}
            </p>
            <p className="text-xs leading-relaxed text-gold-soft/90">
              {data.masa[locale]} · {data.paksha[locale]} · {data.sanskritVaara[locale]}
            </p>
          </div>
        </div>
        <Link
          href={`/${locale}/panchangam`}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-gold-soft ring-1 ring-gold/40 transition hover:bg-white/20"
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

      <dl className="divide-y divide-sand/80">
        {rows.map((row) => (
          <div
            key={row.label}
            className={`flex items-baseline justify-between gap-4 ${padX} py-2.5`}
          >
            <dt className="flex shrink-0 items-center gap-1.5 text-sm text-stone-500">
              {row.icon}
              {row.label}
            </dt>
            <dd className="text-right">
              <span className="font-serif text-sm font-bold text-maroon sm:text-base">
                {row.value}
              </span>
              {row.sub ? (
                <span className="ml-1.5 text-xs font-normal text-stone-500">· {row.sub}</span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>

      <div
        className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-sand/80 bg-ivory/50 ${padX} py-2 text-xs text-stone-600`}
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
