"use client";

import { useCallback, useEffect, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, X } from "lucide-react";
import { ui, type Locale } from "@/lib/i18n";
import type { PublicGalleryImage } from "@/lib/queries/public-gallery";

export function GalleryLightbox({
  images,
  locale,
}: {
  images: PublicGalleryImage[];
  locale: Locale;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const t = ui[locale];

  const close = useCallback(() => setIndex(null), []);
  const step = useCallback(
    (delta: number) =>
      setIndex((current) =>
        current === null ? current : (current + delta + images.length) % images.length,
      ),
    [images.length],
  );

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, step]);

  if (images.length === 0) return null;

  const current = index !== null ? images[index] : null;

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {images.map((image, i) => (
          <figure key={image.id} className="w-full" style={{ maxWidth: "360px" }}>
            <button
              type="button"
              onClick={() => setIndex(i)}
              className="group relative block w-full cursor-pointer overflow-hidden rounded-2xl shadow-sm"
              style={{ aspectRatio: "4 / 3" }}
              aria-label={image.caption[locale] || t.viewAlbum}
            >
              {image.thumbUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image.thumbUrl}
                  alt={image.caption[locale]}
                  loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  className="absolute inset-0 transition duration-300 group-hover:scale-105"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center bg-maroon-dark text-white">
                  <Camera className="h-8 w-8" />
                </span>
              )}
            </button>
            {image.caption[locale] ? (
              <figcaption className="mt-1.5 line-clamp-2 text-sm text-stone-600">
                {image.caption[locale]}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {current ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption[locale]}
          onClick={close}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "rgba(0,0,0,0.92)",
            padding: "1rem",
          }}
        >
          <button
            type="button"
            onClick={close}
            aria-label={t.close}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25"
          >
            <X className="h-6 w-6" />
          </button>
          {images.length > 1 ? (
            <>
              <button
                type="button"
                aria-label={t.prevPhoto}
                onClick={(e) => {
                  e.stopPropagation();
                  step(-1);
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25"
              >
                <ChevronLeft className="h-7 w-7" />
              </button>
              <button
                type="button"
                aria-label={t.nextPhoto}
                onClick={(e) => {
                  e.stopPropagation();
                  step(1);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25"
              >
                <ChevronRight className="h-7 w-7" />
              </button>
            </>
          ) : null}

          <figure
            className="max-h-full text-center"
            style={{ maxWidth: "min(1100px, 100%)" }}
            onClick={(e) => e.stopPropagation()}
          >
            {current.displayUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={current.displayUrl}
                alt={current.caption[locale]}
                style={{ maxWidth: "100%", maxHeight: "82vh", objectFit: "contain" }}
                className="mx-auto rounded-xl"
              />
            ) : null}
            <figcaption className="mt-3 text-sm text-white/90">
              {current.caption[locale]}
              <span className="ml-3 text-white/60">
                {(index ?? 0) + 1} / {images.length}
              </span>
            </figcaption>
          </figure>
        </div>
      ) : null}
    </>
  );
}
