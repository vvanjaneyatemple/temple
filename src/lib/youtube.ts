export const DEFAULT_YOUTUBE_CHANNEL_ID = "UCm9pzI2_NocCtk6hXOpVi7g";

const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export function isValidVideoId(value: string): boolean {
  return VIDEO_ID_PATTERN.test(value);
}

export interface ParsedYoutubeUrl {
  id: string;
  type: "video" | "playlist";
}

export function parseYoutubeUrl(input: string): ParsedYoutubeUrl | null {
  const raw = input.trim();
  if (!raw) return null;

  if (VIDEO_ID_PATTERN.test(raw)) {
    return { id: raw, type: "video" };
  }

  let url: URL;
  try {
    url = new URL(raw.startsWith("http") ? raw : `https://${raw}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");

  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0] ?? "";
    return isValidVideoId(id) ? { id, type: "video" } : null;
  }

  if (host === "youtube.com" || host === "youtube-nocookie.com") {
    const list = url.searchParams.get("list");
    if (url.pathname === "/watch") {
      const id = url.searchParams.get("v") ?? "";
      if (isValidVideoId(id)) return { id, type: "video" };
    }
    const shortsMatch = url.pathname.match(/^\/(?:shorts|embed|live|v)\/([A-Za-z0-9_-]{11})/);
    if (shortsMatch) {
      return { id: shortsMatch[1], type: "video" };
    }
    if (url.pathname === "/playlist" && list) {
      return { id: list, type: "playlist" };
    }
    if (list && !url.searchParams.get("v")) {
      return { id: list, type: "playlist" };
    }
  }

  return null;
}

export function youtubeThumbnailUrl(videoId: string, type: "video" | "playlist"): string | null {
  if (type !== "video") return null;
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}

export function youtubeEmbedUrl(id: string, type: "video" | "playlist"): string {
  return type === "playlist"
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(id)}`
    : `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}

export function youtubeWatchUrl(id: string, type: "video" | "playlist"): string {
  return type === "playlist"
    ? `https://www.youtube.com/playlist?list=${encodeURIComponent(id)}`
    : `https://www.youtube.com/watch?v=${id}`;
}
