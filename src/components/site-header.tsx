"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Globe, HeartHandshake, Menu, X } from "lucide-react";
import { otherLocale, ui, type Locale } from "@/lib/i18n";

const NAV_KEYS = [
  ["navHome", ""],
  ["navAbout", "about"],
  ["navDeities", "deities"],
  ["navPoojas", "poojas"],
  ["navPanchangam", "panchangam"],
  ["navFestivals", "festivals"],
  ["navGallery", "gallery"],
  ["navVideos", "videos"],
  ["navAnnouncements", "announcements"],
  ["navContact", "contact"],
] as const;

export function SiteHeader({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const other = otherLocale(locale);

  const switchPath = (() => {
    if (!pathname) return `/${other}`;
    const parts = pathname.split("/").filter(Boolean);
    if (parts.length > 0 && (parts[0] === "te" || parts[0] === "en")) {
      parts[0] = other;
      return `/${parts.join("/")}`;
    }
    return `/${other}`;
  })();

  return (
    <header className="sticky top-0 z-40 border-b border-gold/40 bg-ivory/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="inline-flex rounded-md p-2 text-maroon hover:bg-sand lg:hidden"
          aria-expanded={open}
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>

        <nav className="hidden min-w-0 lg:block" aria-label="Main">
          <ul className="flex flex-nowrap items-center gap-0.5">
            {NAV_KEYS.map(([key, slug]) => (
              <li key={key} className="shrink-0">
                <Link
                  href={slug ? `/${locale}/${slug}` : `/${locale}`}
                  className="block whitespace-nowrap rounded-lg px-2 py-1.5 text-[13px] font-medium text-stone-800 transition hover:bg-sand/70 hover:text-maroon"
                >
                  {t[key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Link
            href={switchPath}
            className="inline-flex items-center gap-1.5 rounded-full border border-maroon/25 px-3 py-1.5 text-sm font-medium text-maroon transition hover:bg-sand"
            aria-label={`Switch language to ${t.languageName}`}
          >
            <Globe className="h-4 w-4" />
            {t.languageName}
          </Link>
          <Link
            href={`/${locale}/donations`}
            className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-maroon-dark sm:px-4"
          >
            <HeartHandshake className="h-4 w-4" />
            <span>{t.donate}</span>
          </Link>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-sand bg-ivory lg:hidden" aria-label="Mobile">
          <ul className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
            {NAV_KEYS.map(([key, slug]) => (
              <li key={key}>
                <Link
                  href={slug ? `/${locale}/${slug}` : `/${locale}`}
                  onClick={() => setOpen(false)}
                  className="block border-b border-sand/70 py-3 text-base font-medium text-stone-900 last:border-0"
                >
                  {t[key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}
