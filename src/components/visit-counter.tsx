"use client";

import { useEffect, useState } from "react";
import { Eye } from "lucide-react";
import type { Locale } from "@/lib/i18n";

const SESSION_KEY = "veeranjaneya_visit_counted";

export function VisitCounter({ locale }: { locale: Locale }) {
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function trackVisit() {
      try {
        const alreadyCounted = sessionStorage.getItem(SESSION_KEY) === "1";
        const res = await fetch("/api/visits", {
          method: alreadyCounted ? "GET" : "POST",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { visits?: number | null };
        if (active && typeof json.visits === "number") {
          setVisits(json.visits);
          if (!alreadyCounted) {
            sessionStorage.setItem(SESSION_KEY, "1");
          }
        }
      } catch {
        // Ignore network errors silently
      }
    }

    trackVisit();
    return () => {
      active = false;
    };
  }, []);

  if (visits === null) return null;

  const formatted = new Intl.NumberFormat("en-IN").format(visits);

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-gold-soft">
      <Eye className="h-3.5 w-3.5" />
      <span>{locale === "te" ? "సందర్శనలు:" : "Site Visits:"}</span>
      <span className="font-semibold text-white">{formatted}</span>
    </span>
  );
}
