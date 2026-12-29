import { CalendarClock, Clock, Info, Moon, Sparkles, Sun } from "lucide-react";
import { ui, type Locale } from "@/lib/i18n";
import {
  MONTHLY_POOJAS,
  WEEKDAY_NAMES,
  WEEKLY_HOURS,
  WEEKLY_POOJAS,
  formatRange,
  formatTime,
  hoursForWeekday,
} from "@/lib/sample-data";

const SHORT_DAYS: Record<Locale, string[]> = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  te: ["ఆదివారం", "సోమవారం", "మంగళవారం", "బుధవారం", "గురువారం", "శుక్రవారం", "శనివారం"],
};

function toMinutes(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + (m ?? 0);
}

export function istNow(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
}

export function TimingsSection({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const now = istNow();
  const weekday = now.getDay();
  const todayHours = hoursForWeekday(weekday);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const isOpen =
    (nowMinutes >= toMinutes(todayHours.morning[0]) &&
      nowMinutes < toMinutes(todayHours.morning[1])) ||
    (nowMinutes >= toMinutes(todayHours.evening[0]) &&
      nowMinutes < toMinutes(todayHours.evening[1]));

  const dateLabel = new Intl.DateTimeFormat(locale === "te" ? "te-IN" : "en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(now);

  const todayPooja = WEEKLY_POOJAS.find((pooja) => pooja.weekday === weekday);

  return (
    <div className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-gold/50 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
              <Clock className="h-5 w-5 text-gold" />
              {t.todaysTimings}
            </h3>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${isOpen ? "bg-green-600" : "bg-red-600"}`} />
              {isOpen ? t.openNow : t.closedNow}
            </span>
          </div>
          <p className="mt-1 text-sm text-stone-500">{dateLabel}</p>

          <dl className="mt-5 space-y-3">
            <div className="flex items-center justify-between rounded-xl bg-cream px-4 py-3">
              <dt className="flex items-center gap-2 font-medium text-stone-700">
                <Sun className="h-4 w-4 text-gold" /> {t.morning}
              </dt>
              <dd className="font-semibold text-stone-900">
                {formatRange(todayHours.morning, locale)}
              </dd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-cream px-4 py-3">
              <dt className="flex items-center gap-2 font-medium text-stone-700">
                <Moon className="h-4 w-4 text-maroon" /> {t.evening}
              </dt>
              <dd className="font-semibold text-stone-900">
                {formatRange(todayHours.evening, locale)}
              </dd>
            </div>
          </dl>

          {todayPooja ? (
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 ring-1 ring-amber-200">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>{t.todayAbhishekam}:</strong> {todayPooja.name[locale]} —{" "}
                {formatTime(todayPooja.time, locale)}. {t.devoteesWelcome}.
              </span>
            </p>
          ) : null}
        </section>

        <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
          <h3 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
            <CalendarClock className="h-5 w-5 text-gold" />
            {t.weeklyHours}
          </h3>
          <div className="mt-5 space-y-3">
            {WEEKLY_HOURS.map((entry) => (
              <div
                key={entry.days.join("-")}
                className={`rounded-xl px-4 py-3 ${
                  entry.days.includes(weekday) ? "bg-sand/70 ring-1 ring-gold/50" : "bg-cream"
                }`}
              >
                <p className="font-semibold text-stone-900">
                  {entry.days.map((day) => SHORT_DAYS[locale][day]).join(", ")}
                </p>
                <p className="mt-1 text-sm text-stone-600">
                  {t.morning}: {formatRange(entry.morning, locale)}
                  <span className="mx-2 text-stone-300">|</span>
                  {t.evening}: {formatRange(entry.evening, locale)}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-bold text-maroon">{t.weeklyPoojas}</h3>
          <ul className="mt-4 space-y-3">
            {WEEKLY_POOJAS.map((pooja) => (
              <li
                key={pooja.name.en}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-4 py-3"
              >
                <span>
                  <span className="font-semibold text-stone-900">{pooja.name[locale]}</span>
                  <span className="block text-sm text-stone-500">
                    {WEEKDAY_NAMES[locale][pooja.weekday]} — {t.devoteesWelcome}
                  </span>
                </span>
                <span className="font-semibold text-maroon">{formatTime(pooja.time, locale)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-bold text-maroon">{t.monthlyPoojas}</h3>
          <ul className="mt-4 space-y-3">
            {MONTHLY_POOJAS.map((pooja) => (
              <li
                key={pooja.name.en}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream px-4 py-3"
              >
                <span>
                  <span className="font-semibold text-stone-900">{pooja.name[locale]}</span>
                  <span className="block text-sm text-stone-500">{pooja.occasion[locale]}</span>
                </span>
                {pooja.time ? (
                  <span className="font-semibold text-maroon">{formatTime(pooja.time, locale)}</span>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-start gap-2 text-sm text-stone-500">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            {t.adminDatesNote}
          </p>
        </section>
      </div>
    </div>
  );
}
