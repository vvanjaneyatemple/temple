"use client";

import { useState } from "react";
import { PlayCircle } from "lucide-react";
import { youtubeEmbedUrl } from "@/lib/youtube";

export function YoutubeEmbed({
  videoId,
  type,
  thumbnailUrl,
  title,
}: {
  videoId: string;
  type: "video" | "playlist";
  thumbnailUrl: string | null;
  title: string;
}) {
  const [playing, setPlaying] = useState(false);
  const resolvedThumb =
    thumbnailUrl ?? (type === "video" ? `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg` : null);

  return (
    <div
      // Inline aspect-ratio on purpose: Tailwind's generated CSS in dev did not
      // emit pt-[56.25%] / aspect-video for this component, collapsing the box to 0 height.
      style={{ aspectRatio: "16 / 9" }}
      className="relative w-full overflow-hidden rounded-2xl bg-maroon-dark shadow-sm"
    >
      {playing ? (
        <iframe
          src={youtubeEmbedUrl(videoId, type)}
          title={title}
          className="absolute inset-0 h-full w-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full cursor-pointer text-left"
          aria-label={`Play: ${title}`}
        >
          {resolvedThumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={resolvedThumb}
              alt={title}
              loading="lazy"
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              className="absolute inset-0 opacity-90 transition duration-300 group-hover:scale-105 group-hover:opacity-100"
            />
          ) : (
            <span className="absolute inset-0 bg-gradient-to-br from-maroon to-maroon-dark" />
          )}
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/30 px-4 text-center text-white transition group-hover:bg-black/40">
            <PlayCircle className="h-14 w-14 text-white drop-shadow-lg transition group-hover:scale-110" />
            <span className="line-clamp-2 max-w-md font-serif text-base font-bold drop-shadow sm:text-lg">
              {title}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
