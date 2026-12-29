import { DEFAULT_YOUTUBE_CHANNEL_ID, isValidVideoId } from "@/lib/youtube";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export interface LiveRefreshResult {
  isLive: boolean;
  videoId: string | null;
  error?: string;
}

const API_BASE = "https://www.googleapis.com/youtube/v3";

async function fetchJson(url: string): Promise<Record<string, unknown>> {
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`YouTube API error ${response.status}`);
  }
  return (await response.json()) as Record<string, unknown>;
}

function itemsOf(data: Record<string, unknown>): Record<string, unknown>[] {
  return Array.isArray(data.items) ? (data.items as Record<string, unknown>[]) : [];
}

/**
 * Checks the temple channel's uploads playlist for a currently-live stream
 * (2 quota units per run: playlistItems.list + videos.list).
 * Stores the outcome in live_status (single row, id = 1).
 */
export async function refreshLiveStatus(): Promise<LiveRefreshResult> {
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (!apiKey) {
    return { isLive: false, videoId: null, error: "YOUTUBE_API_KEY is not configured." };
  }

  const channelId = process.env.YOUTUBE_CHANNEL_ID?.trim() || DEFAULT_YOUTUBE_CHANNEL_ID;

  try {
    const channelData = await fetchJson(
      `${API_BASE}/channels?part=contentDetails&id=${encodeURIComponent(channelId)}&key=${apiKey}`,
    );
    const channel = itemsOf(channelData)[0];
    const uploadsPlaylistId = (
      (((channel?.contentDetails as Record<string, unknown> | undefined)?.relatedPlaylists as
        | Record<string, unknown>
        | undefined) ?? {}) as Record<string, unknown>
    )?.uploads as string | undefined;

    if (!uploadsPlaylistId) {
      return { isLive: false, videoId: null, error: "Uploads playlist not found for channel." };
    }

    const playlistData = await fetchJson(
      `${API_BASE}/playlistItems?part=contentDetails&playlistId=${encodeURIComponent(uploadsPlaylistId)}&maxResults=5&key=${apiKey}`,
    );

    const recentIds = itemsOf(playlistData)
      .map((item) => (item.contentDetails as Record<string, unknown> | undefined)?.videoId)
      .filter((id): id is string => typeof id === "string" && isValidVideoId(id));

    let liveVideoId: string | null = null;

    if (recentIds.length > 0) {
      const videosData = await fetchJson(
        `${API_BASE}/videos?part=liveStreamingDetails&id=${recentIds.join(",")}&key=${apiKey}`,
      );

      for (const item of itemsOf(videosData)) {
        const details = item.liveStreamingDetails as
          | { actualStartTime?: string; actualEndTime?: string }
          | undefined;
        if (details?.actualStartTime && !details.actualEndTime && typeof item.id === "string") {
          liveVideoId = item.id;
          break;
        }
      }
    }

    const result: LiveRefreshResult = { isLive: liveVideoId !== null, videoId: liveVideoId };

    const supabase = createSupabaseAdminClient();
    const { error } = await supabase
      .from("live_status")
      .update({
        is_live: result.isLive,
        youtube_video_id: result.videoId,
        checked_at: new Date().toISOString(),
      })
      .eq("id", 1);

    if (error) {
      return { ...result, error: error.message };
    }

    return result;
  } catch (error) {
    return {
      isLive: false,
      videoId: null,
      error: error instanceof Error ? error.message : "Live check failed.",
    };
  }
}
