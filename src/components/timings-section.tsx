import { CalendarClock, Clock, Sparkles, Sun, Moon } from "lucide-react";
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

export function TimingsSection({
  locale,
  hideTodayHeading = false,
}: {
  locale: Locale;
  hideTodayHeading?: boolean;
}) {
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

  const headingClass = "flex items-center gap-1.5 text-base font-bold text-maroon";

  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-white shadow-sm">
      {/* Today + weekly hours */}
      <div className="grid lg:grid-cols-2">
        <section className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {hideTodayHeading ? (
              <p className="text-sm font-medium text-stone-600">{dateLabel}</p>
            ) : (
              <h3 className={headingClass}>
                <Clock className="h-4 w-4 text-gold" />
                {t.todaysTimings}
              </h3>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                isOpen ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-green-600" : "bg-red-600"}`} />
              {isOpen ? t.openNow : t.closedNow}
            </span>
          </div>
          {hideTodayHeading ? null : (
            <p className="mt-0.5 text-xs text-stone-500">{dateLabel}</p>
          )}

          <dl className="mt-3 divide-y divide-sand text-sm">
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="flex items-center gap-2 text-stone-700">
                <Sun className="h-4 w-4 text-gold" /> {t.morning}
              </dt>
              <dd className="whitespace-nowrap font-semibold text-stone-900">
                {formatRange(todayHours.morning, locale, { omitLeadingPeriodInTe: true })}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="flex items-center gap-2 text-stone-700">
                <Moon className="h-4 w-4 text-maroon" /> {t.evening}
              </dt>
              <dd className="whitespace-nowrap font-semibold text-stone-900">
                {formatRange(todayHours.evening, locale, { omitLeadingPeriodInTe: true })}
              </dd>
            </div>
          </dl>

          {todayPooja ? (
            <p className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>{t.todayAbhishekam}:</strong> {todayPooja.name[locale]} —{" "}
                {formatTime(todayPooja.time, locale)}. {t.devoteesWelcome}.
              </span>
            </p>
          ) : null}
        </section>

        <section className="border-t border-sand p-5 lg:border-l lg:border-t-0">
          <h3 className={headingClass}>
            <CalendarClock className="h-4 w-4 text-gold" />
            {t.weeklyHours}
          </h3>
          <div className="mt-3 divide-y divide-sand text-sm">
            {WEEKLY_HOURS.map((entry) => {
              const isToday = entry.days.includes(weekday);
              return (
                <div key={entry.days.join("-")} className="flex flex-wrap items-baseline justify-between gap-x-3 py-2">
                  <p className={isToday ? "font-bold text-maroon" : "font-semibold text-stone-900"}>
                    {entry.days.map((day) => SHORT_DAYS[locale][day]).join(", ")}
                    {isToday ? (
                      <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-maroon-dark">
                        {locale === "te" ? "నేడు" : "Today"}
                      </span>
                    ) : null}
                  </p>
                  <p className="text-stone-600">
                    {t.morning} {formatRange(entry.morning, locale, { omitLeadingPeriodInTe: true })}
                    <span className="mx-1.5 text-stone-300">|</span>
                    {t.evening} {formatRange(entry.evening, locale, { omitLeadingPeriodInTe: true })}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Weekly + monthly poojas */}
      <div className="grid border-t border-sand lg:grid-cols-2">
        <section className="p-5">
          <h3 className={headingClass}>{t.weeklyPoojas}</h3>
          <ul className="mt-2 divide-y divide-sand text-sm">
            {WEEKLY_POOJAS.map((pooja) => (
              <li key={pooja.name.en} className="flex items-baseline justify-between gap-3 py-2">
                <span>
                  <span className="font-medium text-stone-900">{pooja.name[locale]}</span>
                  <span className="block text-xs text-stone-500">
                    {WEEKDAY_NAMES[locale][pooja.weekday]} — {t.devoteesWelcome}
                  </span>
                </span>
                <span className="whitespace-nowrap font-semibold text-maroon">
                  {formatTime(pooja.time, locale)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t border-sand p-5 lg:border-l lg:border-t-0">
          <h3 className={headingClass}>{t.monthlyPoojas}</h3>
          <ul className="mt-2 divide-y divide-sand text-sm">
            {MONTHLY_POOJAS.map((pooja) => (
              <li key={pooja.name.en} className="flex items-baseline justify-between gap-3 py-2">
                <span>
                  <span className="font-medium text-stone-900">{pooja.name[locale]}</span>
                  <span className="block text-xs text-stone-500">{pooja.occasion[locale]}</span>
                </span>
                {pooja.time ? (
                  <span className="whitespace-nowrap font-semibold text-maroon">
                    {formatTime(pooja.time, locale)}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-stone-500">{t.adminDatesNote}</p>
        </section>
      </div>
    </div>
  );
}
