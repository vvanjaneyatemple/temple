import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  ANNOUNCEMENTS,
  DONATION,
  FESTIVALS,
  type Announcement,
  type Festival,
  type LocalizedText,
} from "@/lib/sample-data";

export async function getPublicAnnouncements(): Promise<Announcement[]> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("announcements")
      .select("title_te, title_en, content_te, content_en")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("is_important", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20);

    if (error || !data || data.length === 0) return ANNOUNCEMENTS;

    return data.map((row) => ({
      title: {
        te: row.title_te || row.title_en || "",
        en: row.title_en || row.title_te || "",
      },
      body: {
        te: row.content_te || row.content_en || "",
        en: row.content_en || row.content_te || "",
      },
    }));
  } catch {
    return ANNOUNCEMENTS;
  }
}

export async function getPublicFestivals(): Promise<Festival[]> {
  try {
    const supabase = await createSupabaseServerClient();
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
    const supabase = await createSupabaseServerClient();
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
    const supabase = await createSupabaseServerClient();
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
    const supabase = await createSupabaseServerClient();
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
