import Link from "next/link";
import { Mail, MapPin, Phone, PlayCircle } from "lucide-react";
import { ui, type Locale } from "@/lib/i18n";
import { TEMPLE } from "@/lib/sample-data";
import { VisitCounter } from "@/components/visit-counter";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = ui[locale];
  const year = new Date().getFullYear();

  return (
    <footer className="bg-maroon-dark text-amber-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-serif text-lg font-bold">{TEMPLE.name[locale]}</p>
          <p className="mt-2 text-sm text-amber-100/80">{t.footerText}</p>
          <p className="mt-1 text-sm text-amber-100/80">Regd. No. {TEMPLE.regdNo}</p>
        </div>

        <div className="space-y-2 text-sm">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" />
            <span>{TEMPLE.addressLines.join(" ")}</span>
          </p>
          <p>
            <a href={TEMPLE.phoneHref} className="flex items-center gap-2 hover:text-white">
              <Phone className="h-4 w-4 shrink-0 text-gold-soft" />
              {TEMPLE.phoneDisplay}
            </a>
          </p>
          <p>
            <a href={`mailto:${TEMPLE.email}`} className="flex items-center gap-2 hover:text-white">
              <Mail className="h-4 w-4 shrink-0 text-gold-soft" />
              {TEMPLE.email}
            </a>
          </p>
          <p className="pt-1">
            <a
              href={TEMPLE.mapUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold-soft transition hover:bg-white/20 hover:text-white"
            >
              <MapPin className="h-3.5 w-3.5" /> {t.viewMap}
            </a>
          </p>
        </div>

        <nav aria-label="Footer" className="text-sm">
          <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
            <li><Link className="hover:text-white" href={`/${locale}/about`}>{t.navAbout}</Link></li>
            <li><Link className="hover:text-white" href={`/${locale}/deities`}>{t.navDeities}</Link></li>
            <li><Link className="hover:text-white" href={`/${locale}/poojas`}>{t.navPoojas}</Link></li>
            <li><Link className="hover:text-white" href={`/${locale}/festivals`}>{t.navFestivals}</Link></li>
            <li><Link className="hover:text-white" href={`/${locale}/gallery`}>{t.navGallery}</Link></li>
            <li><Link className="hover:text-white" href={`/${locale}/donations`}>{t.navDonations}</Link></li>
            <li>
              <Link className="text-gold-soft hover:text-white" href={`/${locale}/hanuman-chalisa`}>
                {locale === "te" ? "హనుమాన్ చాలీసా" : "Hanuman Chalisa"}
              </Link>
            </li>
          </ul>
          <p className="mt-4">
            <a
              href={TEMPLE.youtubeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 font-medium text-gold-soft hover:text-white"
            >
              <PlayCircle className="h-5 w-5" />
              {t.watchChannel}
            </a>
          </p>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-center text-xs text-amber-100/70 sm:flex-row sm:px-6">
          <p>© {year} {TEMPLE.committee}. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <Link href={`/${locale}/usage`} className="font-medium text-gold-soft hover:text-white">
              {locale === "te" ? "వినియోగ వివరాలు" : "Usage"}
            </Link>
            <VisitCounter locale={locale} />
          </div>
        </div>
      </div>
    </footer>
  );
}
