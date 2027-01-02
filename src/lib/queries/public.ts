import { createSupabasePublicClient } from "@/lib/supabase/public";
import { galleryPublicUrl } from "@/lib/storage";
import { getTodayIstDateString } from "@/lib/panchangam";
import {
  ANNOUNCEMENTS,
  DEITIES,
  DONATION,
  FESTIVALS,
  type Announcement,
  type Festival,
  type LocalizedText,
} from "@/lib/sample-data";

export async function getPublicAnnouncements(): Promise<Announcement[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("announcements")
      .select("title_te, title_en, content_te, content_en, start_date, end_date, is_important")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("start_date", { ascending: true, nullsFirst: false })
      .order("is_important", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(30);

    if (error || !data || data.length === 0) return ANNOUNCEMENTS;

    const todayIst = getTodayIstDateString();

    // Keep active and upcoming announcements (visible through the full event day in IST)
    const active = data.filter((row) => {
      const effectiveEnd = row.end_date || row.start_date;
      if (!effectiveEnd) return true;
      return effectiveEnd >= todayIst;
    });

    if (active.length === 0) return ANNOUNCEMENTS;

    // Sort by start_date ascending (soonest first), with important items first on the same date
    active.sort((a, b) => {
      const da = a.start_date || "9999-12-31";
      const db = b.start_date || "9999-12-31";
      if (da !== db) return da.localeCompare(db);
      return Number(Boolean(b.is_important)) - Number(Boolean(a.is_important));
    });

    return active.map((row) => ({
      title: {
        te: row.title_te || row.title_en || "",
        en: row.title_en || row.title_te || "",
      },
      body: {
        te: row.content_te || row.content_en || "",
        en: row.content_en || row.content_te || "",
      },
      startDate: row.start_date ?? null,
      endDate: row.end_date ?? null,
      isImportant: Boolean(row.is_important),
    }));
  } catch {
    return ANNOUNCEMENTS;
  }
}

export async function getPublicFestivals(): Promise<Festival[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("festivals")
      .select("slug, name_te, name_en, description_te, description_en")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) return FESTIVALS;

    return data.map((row) => ({
      slug: row.slug,
      name: {
        te: row.name_te || row.name_en || "",
        en: row.name_en || row.name_te || "",
      },
      occasion: {
        te: row.description_te || row.description_en || "",
        en: row.description_en || row.description_te || "",
      },
    }));
  } catch {
    return FESTIVALS;
  }
}

export async function getPublicDonation() {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("donation_details")
      .select("upi_id, account_holder, bank_name, branch, account_number, ifsc")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("updated_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error || !data) return DONATION;

    return {
      upiQrImage: DONATION.upiQrImage,
      upiId: data.upi_id ?? DONATION.upiId,
      accountHolder: data.account_holder ?? DONATION.accountHolder,
      bankName: data.bank_name ?? DONATION.bankName,
      branch: data.branch ?? DONATION.branch,
      accountNumber: data.account_number ?? DONATION.accountNumber,
      ifsc: data.ifsc ?? DONATION.ifsc,
    };
  } catch {
    return DONATION;
  }
}

export interface PublicVideo {
  id: string;
  title: LocalizedText;
  videoId: string;
  type: "video" | "playlist";
  thumbnailUrl: string | null;
  isFeatured: boolean;
}

export interface PublicLiveStatus {
  isLive: boolean;
  videoId: string | null;
  overrideMode: "auto" | "on" | "off";
  effectivelyLive: boolean;
}

export async function getPublicVideos(): Promise<PublicVideo[]> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("youtube_videos")
      .select("id, youtube_video_id, title_te, title_en, video_type, thumbnail_url, is_featured")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("is_featured", { ascending: false })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(24);

    if (error || !data) return [];

    return data.map((row) => ({
      id: row.id,
      title: {
        te: row.title_te || row.title_en || "",
        en: row.title_en || row.title_te || "",
      },
      videoId: row.youtube_video_id,
      type: row.video_type === "playlist" ? "playlist" : "video",
      thumbnailUrl: row.thumbnail_url,
      isFeatured: Boolean(row.is_featured),
    }));
  } catch {
    return [];
  }
}

export async function getPublicLiveStatus(): Promise<PublicLiveStatus> {
  const fallback: PublicLiveStatus = {
    isLive: false,
    videoId: null,
    overrideMode: "auto",
    effectivelyLive: false,
  };

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("live_status")
      .select("is_live, youtube_video_id, override_mode")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return fallback;

    const overrideMode = (["auto", "on", "off"] as const).includes(data.override_mode as "auto")
      ? (data.override_mode as "auto" | "on" | "off")
      : "auto";

    return {
      isLive: Boolean(data.is_live),
      videoId: data.youtube_video_id,
      overrideMode,
      effectivelyLive: overrideMode === "on" || (overrideMode === "auto" && Boolean(data.is_live)),
    };
  } catch {
    return fallback;
  }
}

export interface PublicDeity {
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  image: string | null;
  isMain: boolean;
}

export function resolveDeityImageUrl(imageKey: string | null | undefined): string | null {
  if (!imageKey) return null;
  const trimmed = imageKey.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("/") || trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return galleryPublicUrl(trimmed);
}

export async function getPublicDeities(): Promise<PublicDeity[]> {
  const builtin: PublicDeity[] = DEITIES.map((deity) => ({
    slug: deity.slug,
    name: deity.name,
    description: deity.description,
    image: deity.image || null,
    isMain: deity.isMain,
  }));

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("deities")
      .select("slug, name_te, name_en, description_te, description_en, image_key, is_main")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("is_main", { ascending: false })
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data || data.length === 0) return builtin;

    const fromDb: PublicDeity[] = data.map((row) => ({
      slug: row.slug,
      name: {
        te: row.name_te || row.name_en || "",
        en: row.name_en || row.name_te || "",
      },
      description: {
        te: row.description_te || row.description_en || "",
        en: row.description_en || row.description_te || "",
      },
      image: resolveDeityImageUrl(row.image_key),
      isMain: Boolean(row.is_main),
    }));

    // Database rows override built-ins by slug; built-ins not yet saved
    // to the database stay visible so editing one deity never hides another.
    const dbSlugs = new Set(fromDb.map((deity) => deity.slug));
    const merged = [...fromDb, ...builtin.filter((deity) => !dbSlugs.has(deity.slug))];
    merged.sort((a, b) => Number(b.isMain) - Number(a.isMain));
    return merged;
  } catch {
    return builtin;
  }
}

export interface PublicTempleHistory {
  title: LocalizedText;
  content: LocalizedText;
}

export async function getPublicTempleHistory(): Promise<PublicTempleHistory | null> {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("temple_pages")
      .select("title_te, title_en, content_te, content_en")
      .eq("page_slug", "history")
      .eq("status", "published")
      .is("deleted_at", null)
      .maybeSingle();

    if (error || !data || (!data.content_te && !data.content_en)) return null;

    return {
      title: {
        te: data.title_te || data.title_en || "దేవాలయ చరిత్ర",
        en: data.title_en || data.title_te || "Temple History",
      },
      content: {
        te: data.content_te || data.content_en || "",
        en: data.content_en || data.content_te || "",
      },
    };
  } catch {
    return null;
  }
}
