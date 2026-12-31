"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { refreshLiveStatus } from "@/lib/youtube-live";
import { parseYoutubeUrl, youtubeThumbnailUrl } from "@/lib/youtube";

function revalidateVideoPages() {
  revalidatePath("/admin");
  revalidatePath("/admin/videos");
  revalidatePath("/te");
  revalidatePath("/en");
  revalidatePath("/te/videos");
  revalidatePath("/en/videos");
}

export async function createVideo(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const urlInput = String(formData.get("youtube_url") ?? "").trim();
  const parsed = parseYoutubeUrl(urlInput);
  if (!parsed) {
    throw new Error("Please paste a valid YouTube video or playlist link.");
  }

  const title_te = String(formData.get("title_te") ?? "").trim() || null;
  const title_en = String(formData.get("title_en") ?? "").trim() || null;
  const is_featured = formData.get("is_featured") === "on";
  const status = formData.get("status") === "published" ? "published" : "draft";

  const { error } = await supabase.from("youtube_videos").insert({
    youtube_video_id: parsed.id,
    title_te,
    title_en,
    video_type: parsed.type,
    thumbnail_url: youtubeThumbnailUrl(parsed.id, parsed.type),
    is_featured,
    status,
    updated_by: ctx.profile.id,
  });

  if (error) {
    throw new Error(
      error.message.includes("duplicate")
        ? "This video/playlist is already added."
        : error.message,
    );
  }

  revalidateVideoPages();
}

export async function updateVideo(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const urlInput = String(formData.get("youtube_url") ?? "").trim();
  const parsed = parseYoutubeUrl(urlInput);
  if (!parsed) {
    throw new Error("Please paste a valid YouTube video or playlist link.");
  }

  const title_te = String(formData.get("title_te") ?? "").trim() || null;
  const title_en = String(formData.get("title_en") ?? "").trim() || null;
  const is_featured = formData.get("is_featured") === "on";
  const statusRaw = String(formData.get("status") ?? "published");
  const status = ["published", "draft", "archived"].includes(statusRaw) ? statusRaw : "draft";

  const { error } = await supabase
    .from("youtube_videos")
    .update({
      youtube_video_id: parsed.id,
      title_te,
      title_en,
      video_type: parsed.type,
      thumbnail_url: youtubeThumbnailUrl(parsed.id, parsed.type),
      is_featured,
      status,
      updated_by: ctx.profile.id,
    })
    .eq("id", id)
    .is("deleted_at", null);

  if (error) {
    throw new Error(
      error.message.includes("duplicate")
        ? "Another saved video already uses this YouTube link."
        : error.message,
    );
  }

  revalidateVideoPages();
}

export async function setVideoStatus(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "draft");
  if (!id || !["draft", "published", "archived"].includes(status)) return;

  const { error } = await supabase
    .from("youtube_videos")
    .update({ status, updated_by: ctx.profile.id })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidateVideoPages();
}

export async function softDeleteVideo(formData: FormData) {
  const ctx = await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const { error } = await supabase
    .from("youtube_videos")
    .update({ deleted_at: new Date().toISOString(), updated_by: ctx.profile.id })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidateVideoPages();
}

export async function setLiveOverride(formData: FormData) {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const override = String(formData.get("override_mode") ?? "auto");
  if (!["auto", "on", "off"].includes(override)) return;

  const { error } = await supabase
    .from("live_status")
    .update({ override_mode: override })
    .eq("id", 1);

  if (error) throw new Error(error.message);
  revalidateVideoPages();
}

export async function refreshLiveNow() {
  await requireAdmin();
  await refreshLiveStatus();
  revalidateVideoPages();
}
