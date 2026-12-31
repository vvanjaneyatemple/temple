import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createVideo, refreshLiveNow, setLiveOverride, setVideoStatus, softDeleteVideo, updateVideo } from "@/features/youtube/actions";
import { TEMPLE } from "@/lib/sample-data";
import { youtubeWatchUrl } from "@/lib/youtube";
import { TranslateBar } from "@/components/admin/translate-bar";

export default async function AdminVideosPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const [{ data: rows }, { data: liveRow }] = await Promise.all([
    supabase
      .from("youtube_videos")
      .select("*")
      .is("deleted_at", null)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("live_status").select("*").eq("id", 1).maybeSingle(),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">YouTube Videos</h1>
        <p className="mt-1 text-sm text-stone-600">
          Paste any YouTube link — watch, Shorts, youtu.be, embed, or playlist. Videos embed
          from the temple channel; nothing is downloaded or stored. Channel:{" "}
          <a href={TEMPLE.youtubeUrl} target="_blank" rel="noreferrer" className="font-medium text-maroon underline">
            Open YouTube channel
          </a>
        </p>
      </div>

      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-maroon">Live Darshan</h2>
            <p className="mt-1 text-sm text-stone-600">
              {liveRow?.is_live ? (
                <>
                  Currently <strong className="text-red-700">LIVE</strong>
                  {liveRow.youtube_video_id ? ` (${liveRow.youtube_video_id})` : ""}
                </>
              ) : (
                "Not live right now"
              )}
              {" · "}Mode: <strong>{liveRow?.override_mode ?? "auto"}</strong>
              {liveRow?.checked_at
                ? ` · Last checked ${new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(liveRow.checked_at))}`
                : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <form action={setLiveOverride}>
              <select
                name="override_mode"
                defaultValue={liveRow?.override_mode ?? "auto"}
                className="rounded-full border border-sand bg-cream px-3 py-1.5 text-xs font-semibold text-stone-800"
              >
                <option value="auto">Auto-detect live</option>
                <option value="on">Force ON</option>
                <option value="off">Force OFF</option>
              </select>
              <button type="submit" className="ml-2 rounded-full border border-maroon/30 px-3 py-1.5 text-xs font-semibold text-maroon hover:bg-sand">
                Save
              </button>
            </form>
            <form action={refreshLiveNow}>
              <button type="submit" className="rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-white hover:bg-maroon-dark">
                Refresh Live Status Now
              </button>
            </form>
          </div>
        </div>
        <p className="mt-3 text-xs text-stone-500">
          Auto-detection needs <span className="font-mono">YOUTUBE_API_KEY</span> in server env (Vercel Cron hits
          <span className="font-mono"> /api/cron/youtube </span> automatically after deployment). Manual override works without it.
        </p>
      </section>

      <form action={createVideo} className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Add Video / Playlist</h2>
        <div>
          <label className="block text-sm font-medium text-stone-700">YouTube URL *</label>
          <input
            name="youtube_url"
            required
            placeholder="https://www.youtube.com/watch?v=… or youtu.be/… or playlist link"
            className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Title (Telugu)</label>
            <input name="title_te" className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900" />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Title (English)</label>
            <input name="title_en" className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900" />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700">
            <input type="checkbox" name="is_featured" className="h-4 w-4 accent-maroon" />
            Featured video
          </label>
          <div className="flex items-center gap-3">
            <select name="status" defaultValue="published" className="rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900">
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <button type="submit" className="rounded-full bg-maroon px-6 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark">
              Add Video
            </button>
          </div>
        </div>
      </form>

      <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
        <h2 className="font-serif text-xl font-bold text-maroon">Saved Videos</h2>
        {!rows || rows.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No videos added yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-sand">
            {rows.map((row) => (
              <li key={row.id} className="py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    {row.thumbnail_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={row.thumbnail_url}
                        alt=""
                        className="h-12 w-20 shrink-0 rounded-lg border border-sand object-cover"
                      />
                    ) : null}
                    <div className="min-w-0">
                      <p className="font-semibold text-stone-900">
                        {row.title_te || row.title_en || row.youtube_video_id}
                        {row.is_featured ? (
                          <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-maroon-dark">FEATURED</span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-stone-500">
                        {row.video_type} · {row.youtube_video_id} · {row.status}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={setVideoStatus}>
                      <input type="hidden" name="id" value={row.id} />
                      <input type="hidden" name="status" value={row.status === "published" ? "draft" : "published"} />
                      <button type="submit" className="rounded-full border border-maroon/30 px-3 py-1 text-xs font-semibold text-maroon hover:bg-sand">
                        {row.status === "published" ? "Unpublish" : "Publish"}
                      </button>
                    </form>
                    <form action={softDeleteVideo}>
                      <input type="hidden" name="id" value={row.id} />
                      <button type="submit" className="rounded-full border border-red-200 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50">
                        Delete
                      </button>
                    </form>
                  </div>
                </div>

                <details className="mt-3 rounded-xl border border-sand/80 bg-ivory/60 px-4 py-2.5">
                  <summary className="cursor-pointer text-xs font-semibold text-maroon">
                    Edit Video
                  </summary>
                  <form action={updateVideo} className="mt-3 space-y-3">
                    <input type="hidden" name="id" value={row.id} />
                    <TranslateBar pairs={[{ enName: "title_en", teName: "title_te" }]} />
                    <div>
                      <label className="block text-xs font-semibold text-stone-700">YouTube URL *</label>
                      <input
                        name="youtube_url"
                        required
                        defaultValue={youtubeWatchUrl(
                          row.youtube_video_id,
                          row.video_type === "playlist" ? "playlist" : "video",
                        )}
                        className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">Title (Telugu)</label>
                        <input
                          name="title_te"
                          defaultValue={row.title_te ?? ""}
                          className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-stone-700">Title (English)</label>
                        <input
                          name="title_en"
                          defaultValue={row.title_en ?? ""}
                          className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2 text-sm font-medium text-stone-700">
                        <input type="checkbox" name="is_featured" defaultChecked={Boolean(row.is_featured)} className="h-4 w-4 accent-maroon" />
                        Featured video
                      </label>
                      <div className="flex items-center gap-2">
                        <select
                          name="status"
                          defaultValue={row.status}
                          className="rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
                        >
                          <option value="published">Published</option>
                          <option value="draft">Draft</option>
                          <option value="archived">Archived</option>
                        </select>
                        <button type="submit" className="rounded-full bg-maroon px-5 py-1.5 text-sm font-semibold text-white transition hover:bg-maroon-dark">
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </form>
                </details>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
