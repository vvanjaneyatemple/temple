import { createSupabaseServerClient } from "@/lib/supabase/server";
import { galleryPublicUrl } from "@/lib/storage";
import type { LocalizedText } from "@/lib/sample-data";

function localized(te: string | null, en: string | null): LocalizedText {
  return { te: te || en || "", en: en || te || "" };
}

export interface PublicGalleryCategory {
  id: string;
  slug: string;
  name: LocalizedText;
}

export interface PublicGalleryImage {
  id: string;
  thumbUrl: string | null;
  displayUrl: string | null;
  caption: LocalizedText;
  width: number | null;
  height: number | null;
}

export interface PublicGalleryAlbum {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  categoryName: LocalizedText | null;
  eventDate: string | null;
  year: number | null;
  coverUrl: string | null;
  photoCount: number;
}

export interface PublicGalleryAlbumDetail {
  album: Omit<PublicGalleryAlbum, "coverUrl" | "photoCount">;
  images: PublicGalleryImage[];
}

export async function getPublicGalleryCategories(): Promise<PublicGalleryCategory[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("gallery_categories")
      .select("id, slug, name_te, name_en")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("display_order", { ascending: true });
    if (error || !data) return [];
    return data.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: localized(row.name_te, row.name_en),
    }));
  } catch {
    return [];
  }
}

export async function getPublicGalleryAlbums(
  categorySlug?: string | null,
): Promise<PublicGalleryAlbum[]> {
  try {
    const supabase = await createSupabaseServerClient();

    let categoryId: string | null = null;
    if (categorySlug) {
      const { data: category } = await supabase
        .from("gallery_categories")
        .select("id")
        .eq("slug", categorySlug)
        .eq("status", "published")
        .is("deleted_at", null)
        .maybeSingle();
      if (!category) return [];
      categoryId = category.id;
    }

    let query = supabase
      .from("gallery_albums")
      .select(
        "id, category_id, cover_image_id, slug, album_name_te, album_name_en, description_te, description_en, event_date, year, gallery_categories(name_te, name_en)",
      )
      .eq("status", "published")
      .is("deleted_at", null)
      .order("year", { ascending: false })
      .order("event_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(60);
    if (categoryId) query = query.eq("category_id", categoryId);

    const { data: albums, error } = await query;
    if (error || !albums || albums.length === 0) return [];

    const { data: images } = await supabase
      .from("gallery_images")
      .select("id, album_id, thumbnail_r2_key")
      .eq("status", "published")
      .is("deleted_at", null)
      .in(
        "album_id",
        albums.map((a) => a.id),
      )
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(2000);

    const byAlbum = new Map<string, { count: number; firstThumbKey: string | null; thumbById: Map<string, string | null> }>();
    for (const img of images ?? []) {
      const entry =
        byAlbum.get(img.album_id) ?? { count: 0, firstThumbKey: null, thumbById: new Map() };
      if (entry.count === 0) entry.firstThumbKey = img.thumbnail_r2_key;
      entry.count += 1;
      entry.thumbById.set(img.id, img.thumbnail_r2_key);
      byAlbum.set(img.album_id, entry);
    }

    return albums.map((row) => {
      const entry = byAlbum.get(row.id);
      const coverKey = row.cover_image_id
        ? (entry?.thumbById.get(row.cover_image_id) ?? entry?.firstThumbKey ?? null)
        : (entry?.firstThumbKey ?? null);
      const cat = Array.isArray(row.gallery_categories)
        ? row.gallery_categories[0]
        : row.gallery_categories;
      return {
        id: row.id,
        slug: row.slug,
        name: localized(row.album_name_te, row.album_name_en),
        description: localized(row.description_te, row.description_en),
        categoryName: cat ? localized(cat.name_te, cat.name_en) : null,
        eventDate: row.event_date,
        year: row.year,
        coverUrl: galleryPublicUrl(coverKey),
        photoCount: entry?.count ?? 0,
      };
    });
  } catch {
    return [];
  }
}

export async function getPublicGalleryAlbum(
  slug: string,
  search?: string | null,
): Promise<PublicGalleryAlbumDetail | null> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data: row, error } = await supabase
      .from("gallery_albums")
      .select(
        "id, slug, album_name_te, album_name_en, description_te, description_en, event_date, year, gallery_categories(name_te, name_en)",
      )
      .eq("slug", slug)
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();
    if (error || !row) return null;

    let imgQuery = supabase
      .from("gallery_images")
      .select("id, thumbnail_r2_key, display_r2_key, caption_te, caption_en, image_width, image_height")
      .eq("album_id", row.id)
      .eq("status", "published")
      .is("deleted_at", null)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true })
      .limit(500);

    const q = search?.trim().replace(/[%_\\]/g, "");
    if (q) {
      imgQuery = imgQuery.or(`caption_te.ilike.%${q}%,caption_en.ilike.%${q}%`);
    }

    const { data: images } = await imgQuery;
    const cat = Array.isArray(row.gallery_categories)
      ? row.gallery_categories[0]
      : row.gallery_categories;

    return {
      album: {
        id: row.id,
        slug: row.slug,
        name: localized(row.album_name_te, row.album_name_en),
        description: localized(row.description_te, row.description_en),
        categoryName: cat ? localized(cat.name_te, cat.name_en) : null,
        eventDate: row.event_date,
        year: row.year,
      },
      images: (images ?? []).map((img) => ({
        id: img.id,
        thumbUrl: galleryPublicUrl(img.thumbnail_r2_key ?? img.display_r2_key),
        displayUrl: galleryPublicUrl(img.display_r2_key ?? img.thumbnail_r2_key),
        caption: localized(img.caption_te, img.caption_en),
        width: img.image_width,
        height: img.image_height,
      })),
    };
  } catch {
    return null;
  }
}
