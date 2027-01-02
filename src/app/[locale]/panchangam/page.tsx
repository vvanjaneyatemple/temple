import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Moon,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from "lucide-react";
import { isLocale, type Locale } from "@/lib/i18n";
import {
  formatEndTimeLabel,
  getTodayIstDateString,
  isValidDateString,
  shiftDateString,
} from "@/lib/panchangam";
import { getPanchangamForDate } from "@/lib/queries/panchangam";
import { getStotra, getWeekdayStotras, type StotraInfo } from "@/lib/stotras";
import { PageContainer, PageHeader } from "@/components/page-shell";

export const revalidate = 300;

export default async function PanchangamPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const isTe = locale === "te";

  const { date: rawDate } = await searchParams;
  const todayStr = getTodayIstDateString();
  const selectedDate = rawDate && isValidDateString(rawDate) ? rawDate : todayStr;
  const prevDate = shiftDateString(selectedDate, -1);
  const nextDate = shiftDateString(selectedDate, 1);

  const data = await getPanchangamForDate(selectedDate);
  const todaySpecial = data.festival ?? data.special;
  const stotraInfo = data.stotra ? getStotra(data.stotra.id) : null;
  const weekday = new Date(`${selectedDate}T00:00:00Z`).getUTCDay();
  const weekdayStotras = getWeekdayStotras(weekday).filter(
    (item) => item.id !== stotraInfo?.id,
  );

  const renderStotraCard = (
    stotra: StotraInfo,
    eyebrow: string,
    contextLabel?: string,
    sectionId?: string,
  ) => (
    <section
      key={stotra.id}
      id={sectionId}
      className="mt-6 scroll-mt-36 overflow-hidden rounded-2xl border border-sand bg-white shadow-sm"
    >
      <div className="bg-gradient-to-r from-maroon to-maroon-dark px-6 py-4 text-white">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-soft">
          <BookOpen className="h-4 w-4" />
          {eyebrow}
        </p>
        <h3 className="mt-1 font-serif text-xl font-bold sm:text-2xl">
          {stotra.title[locale]}
        </h3>
        <p className="mt-0.5 text-sm text-white/85">
          {isTe ? "రచన: " : "Composed by: "}
          {stotra.author[locale]}
          {contextLabel ? ` · ${contextLabel}` : ""}
        </p>
      </div>

      <div className="bg-ivory/50 px-5 py-6 sm:px-8">
        {stotra.text?.[locale] ? (
          <div className="mx-auto max-w-3xl space-y-5 text-center">
            {stotra.text[locale]
              .split(/\n\s*\n/)
              .map((verse) => verse.trim())
              .filter(Boolean)
              .map((verse, idx) => (
                <p
                  key={idx}
                  className="whitespace-pre-line font-serif text-base leading-loose text-stone-800 sm:text-lg"
                >
                  {verse}
                </p>
              ))}
          </div>
        ) : null}

        <p className="mx-auto mt-6 max-w-xl rounded-xl bg-white px-4 py-2.5 text-center text-xs leading-relaxed text-stone-500 ring-1 ring-sand">
          {isTe
            ? "॥ భక్తితో పఠించండి ॥"
            : "॥ Stotra shown in IAST transliteration — please recite with devotion ॥"}
        </p>
      </div>
    </section>
  );

  return (
    <>
      <PageHeader
        title={isTe ? "దైనిక పంచాంగం" : "Daily Panchangam"}
        subtitle={
          isTe
            ? "వైదేహీనగర్, వనస్థలిపురం, హైదరాబాద్ (భారత ప్రామాణిక సమయం - IST)"
            : "Vaidehinagar, Vanasthalipuram, Hyderabad (IST)"
        }
      />
      <PageContainer>
      {/* Date Navigation & Picker */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Link
            href={`/${locale}/panchangam?date=${prevDate}`}
            className="inline-flex items-center gap-1 rounded-xl border border-sand bg-ivory px-3 py-2 text-sm font-semibold text-maroon transition hover:bg-sand"
          >
            <ChevronLeft className="h-4 w-4" />
            {isTe ? "మునుపటి రోజు" : "Prev Day"}
          </Link>
          {selectedDate !== todayStr ? (
            <Link
              href={`/${locale}/panchangam`}
              className="inline-flex items-center gap-1 rounded-xl bg-maroon px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark"
            >
              {isTe ? "ఈరోజు" : "Today"}
            </Link>
          ) : null}
          <Link
            href={`/${locale}/panchangam?date=${nextDate}`}
            className="inline-flex items-center gap-1 rounded-xl border border-sand bg-ivory px-3 py-2 text-sm font-semibold text-maroon transition hover:bg-sand"
          >
            {isTe ? "తదుపరి రోజు" : "Next Day"}
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        <form action={`/${locale}/panchangam`} method="get" className="flex items-center gap-2">
          <label htmlFor="panchangam-date" className="text-xs font-semibold text-stone-600">
            {isTe ? "తేదీ ఎంచుకోండి:" : "Select date:"}
          </label>
          <input
            id="panchangam-date"
            type="date"
            name="date"
            defaultValue={selectedDate}
            className="rounded-xl border border-sand bg-cream px-3 py-1.5 text-sm text-stone-900"
          />
          <button
            type="submit"
            className="rounded-xl bg-gold px-3.5 py-1.5 text-sm font-semibold text-maroon-dark transition hover:bg-gold-soft"
          >
            {isTe ? "చూడండి" : "Go"}
          </button>
        </form>
      </div>

      {/* Date Header Banner */}
      <div className="mb-6 overflow-hidden rounded-2xl border border-sand bg-gradient-to-r from-maroon to-maroon-dark p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold-soft">
              <CalendarDays className="h-4 w-4" />
              {data.samvatsaram[locale]} · {data.ayanam[locale]} · {data.rutu[locale]} ·{" "}
              {data.masa[locale]} ·{" "}
              {data.paksha[locale]}
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold sm:text-3xl">
              {data.formattedDate[locale]}
            </h2>
            <p className="mt-1 text-sm text-white/85">
              {data.vaara[locale]} ({data.sanskritVaara[locale]})
            </p>
          </div>

          <div className="flex gap-4 rounded-xl bg-white/10 px-4 py-3 text-sm ring-1 ring-white/20">
            <div>
              <p className="flex items-center gap-1 text-xs text-gold-soft">
                <Sunrise className="h-3.5 w-3.5" />
                {isTe ? "సూర్యోదయం" : "Sunrise"}
              </p>
              <p className="mt-0.5 font-semibold">{data.sunrise}</p>
            </div>
            <div className="border-l border-white/20 pl-4">
              <p className="flex items-center gap-1 text-xs text-gold-soft">
                <Sunset className="h-3.5 w-3.5" />
                {isTe ? "సూర్యాస్తమయం" : "Sunset"}
              </p>
              <p className="mt-0.5 font-semibold">{data.sunset}</p>
            </div>
          </div>
        </div>

        {todaySpecial ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-2 rounded-xl bg-gold/20 px-4 py-2 text-sm font-semibold text-gold-soft ring-1 ring-gold/40">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>
                {isTe ? "నేటి విశేషం: " : "Today's Special: "}
                {todaySpecial[locale]}
              </span>
            </span>
            {data.stotra ? (
              <a
                href="#stotra"
                className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2 text-sm font-semibold text-maroon-dark transition hover:bg-gold-soft"
              >
                <BookOpen className="h-4 w-4" />
                {isTe ? "స్తోత్రం చదవండి" : "Read the Stotra"}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      {data.notes ? (
        <div className="mb-6 rounded-2xl border border-gold/40 bg-amber-50/70 p-4 text-sm leading-relaxed text-stone-800">
          <p className="font-serif text-sm font-bold text-maroon">
            {isTe ? "దేవాలయ ప్రత్యేక గమనిక" : "Temple Note"}
          </p>
          <p className="mt-1">{data.notes[locale]}</p>
        </div>
      ) : null}

      {/* Core Panchangam Limbs */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-maroon">
            <Moon className="h-5 w-5 text-gold" />
            {isTe ? "పంచాంగ వివరాలు" : "Panchangam Details"}
          </h3>
          <dl className="mt-4 divide-y divide-sand text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">
                {isTe ? "సంవత్సరం" : "Samvatsaram"}
              </dt>
              <dd className="text-right font-semibold text-maroon">{data.samvatsaram[locale]}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "ఆయనం" : "Ayanam"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.ayanam[locale]}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">
                {isTe ? "వారం (వాసరం)" : "Vaara (Sanskrit)"}
              </dt>
              <dd className="text-right font-semibold text-stone-900">
                {data.vaara[locale]} · {data.sanskritVaara[locale]}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "మాసం" : "Masa"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.masa[locale]}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "ఋతువు" : "Rutu"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.rutu[locale]}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "పక్షం" : "Paksha"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.paksha[locale]}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "తిథి" : "Tithi"}</dt>
              <dd className="text-right">
                <span className="block font-semibold text-maroon">{data.tithi[locale]}</span>
                {data.tithiEndTime ? (
                  <span className="text-xs text-stone-500">
                    {formatEndTimeLabel(data.tithiEndTime, locale)}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "నక్షత్రం" : "Nakshatra"}</dt>
              <dd className="text-right">
                <span className="block font-semibold text-maroon">{data.nakshatra[locale]}</span>
                {data.nakshatraEndTime ? (
                  <span className="text-xs text-stone-500">
                    {formatEndTimeLabel(data.nakshatraEndTime, locale)}
                  </span>
                ) : null}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "యోగం" : "Yoga"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.yoga[locale]}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "కరణం" : "Karana"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.karana[locale]}</dd>
            </div>
          </dl>
        </section>

        {/* Muhurtham & Kalam Timings */}
        <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-serif text-lg font-bold text-maroon">
            <Clock className="h-5 w-5 text-gold" />
            {isTe ? "శుభ & అశుభ సమయాలు" : "Auspicious & Inauspicious Timings"}
          </h3>
          <dl className="mt-4 divide-y divide-sand text-sm">
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-emerald-800">
                {isTe ? "అభిజిత్ ముహూర్తం" : "Abhijit Muhurtham"}
              </dt>
              <dd className="text-right font-semibold text-emerald-900">{data.abhijitMuhurtham}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "రాహుకాలం" : "Rahu Kalam"}</dt>
              <dd className="text-right font-semibold text-maroon">{data.rahuKalam}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "యమగండం" : "Yamagandam"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.yamagandam}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="font-medium text-stone-600">{isTe ? "గుళిక కాలం" : "Gulika Kalam"}</dt>
              <dd className="text-right font-semibold text-stone-900">{data.gulikaKalam}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-start gap-2 rounded-xl bg-ivory p-3.5 text-xs leading-relaxed text-stone-600">
            <Sun className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <p>
              {isTe
                ? "దృక్ సిద్ధాంతం (లాహిరి అయనాంశ) ప్రకారం హైదరాబాద్ సూర్యోదయ సమయానికి గణించబడింది. దేవాలయ ప్రత్యేక పండుగలు మరియు వ్రతాల కోసం అర్చకుల సూచనలను పాటించండి."
                : "Calculated for Hyderabad sunrise using Drik Siddhanta (Lahiri Ayanamsha). For temple-specific vratams and festival observances, please follow temple announcements."}
            </p>
          </div>
        </section>
      </div>

      {/* Today's Special Tithi Stotra */}
      {data.stotra && stotraInfo
        ? renderStotraCard(
            stotraInfo,
            isTe ? "నేటి విశేషం కొరకు స్తోత్ర పాఠం" : "Stotra for Today's Special",
            todaySpecial
              ? `${isTe ? "నేటి విశేషం: " : "Today's Special: "}${todaySpecial[locale]}`
              : undefined,
            "stotra",
          )
        : null}

      {/* Day-of-week (Vaara) Stotras */}
      {weekdayStotras.map((stotra, idx) =>
        renderStotraCard(
          stotra,
          isTe
            ? `${data.vaara.te} విశేష స్తోత్ర పాఠం`
            : `${data.vaara.en} Stotra Reading`,
          `${data.vaara[locale]} (${data.sanskritVaara[locale]})`,
          !stotraInfo && idx === 0 ? "stotra" : undefined,
        ),
      )}
      </PageContainer>
    </>
  );
}
