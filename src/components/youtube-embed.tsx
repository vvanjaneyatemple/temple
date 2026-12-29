"use client";

import { useState } from "react";
import Image from "next/image";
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

  if (playing) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        <iframe
          src={youtubeEmbedUrl(videoId, type)}
          title={title}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl bg-maroon-dark text-left"
      aria-label={`Play: ${title}`}
    >
      {thumbnailUrl ? (
        <Image
          src={thumbnailUrl}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover opacity-90 transition group-hover:opacity-100"
          unoptimized
        />
      ) : (
        <span className="absolute inset-0 bg-gradient-to-br from-maroon to-maroon-dark" />
      )}
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/25 px-4 text-center text-white transition group-hover:bg-black/35">
        <PlayCircle className="h-14 w-14 text-white drop-shadow" />
        <span className="line-clamp-2 max-w-md font-serif text-base font-bold drop-shadow sm:text-lg">
          {title}
        </span>
      </span>
    </button>
  );
}
