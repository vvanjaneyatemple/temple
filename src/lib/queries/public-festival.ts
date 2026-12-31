import { createSupabasePublicClient } from "@/lib/supabase/public";
import { galleryPublicUrl } from "@/lib/storage";
import { FESTIVALS, type Festival, type LocalizedText } from "@/lib/sample-data";
import type { PublicVideo } from "@/lib/queries/public";

function localized(te: string | null, en: string | null): LocalizedText {
  return { te: te || en || "", en: en || te || "" };
}

export interface FestivalYearAlbum {
  id: string;
  slug: string;
  name: LocalizedText;
  year: number | null;
  eventDate: string | null;
  coverUrl: string | null;
  photoCount: number;
}

export interface PublicFestivalDetail {
  festival: Festival;
  albumsByYear: Array<{
    yearLabel: string;
    albums: FestivalYearAlbum[];
  }>;
  videos: PublicVideo[];
}

export async function getPublicFestivalDetail(slug: string): Promise<PublicFestivalDetail | null> {
  const sampleFallback = FESTIVALS.find((f) => f.slug === slug) ?? null;

  try {
    const supabase = createSupabasePublicClient();
    const { data: festRow, error } = await supabase
      .from("festivals")
      .select("id, slug, name_te, name_en, description_te, description_en")
      .eq("slug", slug)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !festRow) {
      if (!sampleFallback) return null;
      return { festival: sampleFallback, albumsByYear: [], videos: [] };
    }

    const festival: Festival = {
      slug: festRow.slug,
      name: localized(festRow.name_te, festRow.name_en),
      occasion: localized(festRow.description_te, festRow.description_en),
    };

    // Fetch published albums linked to this festival + festival occurrences for videos
    const [{ data: albumRows }, { data: occRows }] = await Promise.all([
      supabase
        .from("gallery_albums")
        .select("id, slug, album_name_te, album_name_en, event_date, year, cover_image_id")
        .eq("festival_id", festRow.id)
        .eq("status", "published")
        .is("deleted_at", null)
        .order("year", { ascending: false })
        .order("event_date", { ascending: false })
        .limit(60),
      supabase
        .from("festival_occurrences")
        .select("id")
        .eq("festival_id", festRow.id)
        .is("deleted_at", null)
        .limit(50),
    ]);

    // Fetch thumbnails & counts for linked albums (only small thumbnail keys, zero extra storage)
    const albums: FestivalYearAlbum[] = [];
    if (albumRows && albumRows.length > 0) {
      const { data: imgs } = await supabase
        .from("gallery_images")
        .select("id, album_id, thumbnail_r2_key")
        .eq("status", "published")
        .is("deleted_at", null)
        .in(
          "album_id",
          albumRows.map((a) => a.id),
        )
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: true })
        .limit(1000);

      const byAlbum = new Map<
        string,
        { count: number; firstThumbKey: string | null; thumbById: Map<string, string | null> }
      >();
      for (const img of imgs ?? []) {
        const entry = byAlbum.get(img.album_id) ?? {
          count: 0,
          firstThumbKey: null,
          thumbById: new Map(),
        };
        if (entry.count === 0) entry.firstThumbKey = img.thumbnail_r2_key;
        entry.count += 1;
        entry.thumbById.set(img.id, img.thumbnail_r2_key);
        byAlbum.set(img.album_id, entry);
      }

      for (const row of albumRows) {
        const entry = byAlbum.get(row.id);
        const coverKey = row.cover_image_id
          ? (entry?.thumbById.get(row.cover_image_id) ?? entry?.firstThumbKey ?? null)
          : (entry?.firstThumbKey ?? null);
        albums.push({
          id: row.id,
          slug: row.slug,
          name: localized(row.album_name_te, row.album_name_en),
          year: row.year,
          eventDate: row.event_date,
          coverUrl: galleryPublicUrl(coverKey),
          photoCount: entry?.count ?? 0,
        });
      }
    }

    // Group albums by year (newest first)
    const yearMap = new Map<string, FestivalYearAlbum[]>();
    for (const album of albums) {
      const label = album.year ? String(album.year) : album.eventDate?.slice(0, 4) || "Other";
      const list = yearMap.get(label) ?? [];
      list.push(album);
      yearMap.set(label, list);
    }
    const albumsByYear = [...yearMap.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([yearLabel, list]) => ({ yearLabel, albums: list }));

    // Fetch published YouTube videos linked to any occurrence of this festival
    let videos: PublicVideo[] = [];
    const occIds = (occRows ?? []).map((o) => o.id);
    if (occIds.length > 0) {
      const { data: vidRows } = await supabase
        .from("youtube_videos")
        .select("id, youtube_video_id, title_te, title_en, video_type, thumbnail_url, is_featured")
        .in("festival_occurrence_id", occIds)
        .eq("status", "published")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(24);

      videos = (vidRows ?? []).map((row) => ({
        id: row.id,
        title: localized(row.title_te, row.title_en),
        videoId: row.youtube_video_id,
        type: row.video_type === "playlist" ? "playlist" : "video",
        thumbnailUrl: row.thumbnail_url,
        isFeatured: Boolean(row.is_featured),
      }));
    }

    return { festival, albumsByYear, videos };
  } catch {
    if (!sampleFallback) return null;
    return { festival: sampleFallback, albumsByYear: [], videos: [] };
  }
}
