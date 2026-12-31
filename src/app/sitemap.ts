import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n";

const BASE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://sriveeranjaneya.org.in";

const PAGES = [
  "",
  "about",
  "deities",
  "poojas",
  "panchangam",
  "festivals",
  "gallery",
  "videos",
  "donations",
  "announcements",
  "contact",
  "privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return locales.flatMap((locale) =>
    PAGES.map((page) => ({
      url: `${BASE_URL}/${locale}${page ? `/${page}` : ""}`,
      lastModified: now,
      alternates: {
        languages: Object.fromEntries(
          locales.map((other) => [other, `${BASE_URL}/${other}${page ? `/${page}` : ""}`]),
        ),
      },
    })),
  );
}
