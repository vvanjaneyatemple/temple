"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Globe, HeartHandshake, Menu, X } from "lucide-react";
import { otherLocale, ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";

const NAV_KEYS = [
  ["navHome", ""],
  ["navAbout", "about"],
  ["navDeities", "deities"],
  ["navPoojas", "poojas"],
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
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:gap-4 sm:px-6">
        <Link href={`/${locale}`} className="flex min-w-0 items-center gap-3">
          <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-gold sm:h-13 sm:w-13">
            <Image
              src="/images/hanuman.jpg"
              alt={TEMPLE.name[locale]}
              fill
              sizes="52px"
              className="object-cover object-[center_18%] scale-[2.2]"
              priority
            />
          </span>
          <span className="min-w-0">
            <span className="block truncate font-serif text-base font-bold text-maroon sm:text-xl">
              {TEMPLE.name[locale]}
            </span>
            <span className="hidden truncate text-xs text-stone-600 sm:block">
              Vaidehinagar, Vanasthalipuram, Hyderabad
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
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
            <span className="hidden sm:inline">{t.donate}</span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="inline-flex rounded-md p-2 text-maroon hover:bg-sand lg:hidden"
            aria-expanded={open}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <nav className="hidden border-t border-sand lg:block" aria-label="Main">
        <ul className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-1 px-4 sm:px-6">
          {NAV_KEYS.map(([key, slug]) => (
            <li key={key}>
              <Link
                href={slug ? `/${locale}/${slug}` : `/${locale}`}
                className="block px-3 py-2.5 text-sm font-medium text-stone-800 transition hover:text-maroon"
              >
                {t[key]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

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
