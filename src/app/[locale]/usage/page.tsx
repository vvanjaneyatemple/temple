import { notFound } from "next/navigation";
import {
  CalendarDays,
  Database,
  Download,
  ExternalLink,
  Eye,
  Gauge,
  HardDrive,
  Images,
  Megaphone,
  PlayCircle,
  Sparkles,
  Sun,
} from "lucide-react";
import { isLocale, type Locale } from "@/lib/i18n";
import { createSupabasePublicClient } from "@/lib/supabase/public";
import { PageContainer, PageHeader } from "@/components/page-shell";

export const revalidate = 300;

// Free-tier limits
const MB = 1024 * 1024;
const GB = 1024 * MB;
const DB_LIMIT_BYTES = 500 * MB;
const STORAGE_LIMIT_BYTES = 1 * GB;
const EGRESS_LIMIT_GB = 5;

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes;
  let unitIndex = -1;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value >= 10 ? value.toFixed(1) : value.toFixed(2)} ${units[unitIndex]}`;
}

function pctOf(used: number, limit: number): number {
  if (limit <= 0) return 0;
  return Math.min(100, (used / limit) * 100);
}

function barColor(pct: number): string {
  if (pct >= 85) return "bg-red-500";
  if (pct >= 70) return "bg-amber-500";
  return "bg-emerald-500";
}

function UsageBar({ used, limit, unit }: { used: number; limit: number; unit: string }) {
  const pct = pctOf(used, limit);
  return (
    <div>
      <div className="h-2.5 overflow-hidden rounded-full bg-sand">
        <div
          className={`h-full rounded-full transition-all ${barColor(pct)}`}
          style={{ width: `${Math.max(pct, used > 0 ? 1.5 : 0)}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-stone-500">
        <span className="font-semibold text-stone-800">{pct.toFixed(1)}%</span> of {unit} ·{" "}
        {formatBytes(limit)} free limit
      </p>
    </div>
  );
}

export default async function PublicUsagePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const isTe = locale === "te";

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const projectRef = (() => {
    try {
      const host = new URL(supabaseUrl).hostname;
      return host.split(".")[0] || "";
    } catch {
      return "";
    }
  })();
  const supabaseUsageUrl = projectRef
    ? `https://supabase.com/dashboard/project/${projectRef}/settings/usage`
    : "https://supabase.com/dashboard";
  const supabaseStorageUrl = projectRef
    ? `https://supabase.com/dashboard/project/${projectRef}/storage/buckets`
    : "https://supabase.com/dashboard";

  let supabase: ReturnType<typeof createSupabasePublicClient> | null = null;
  try {
    supabase = createSupabasePublicClient();
  } catch {
    supabase = null;
  }

  async function countRows(table: string, withDeletedFilter = true): Promise<number | null> {
    if (!supabase) return null;
    try {
      let query = supabase.from(table).select("*", { count: "exact", head: true });
      if (withDeletedFilter) query = query.is("deleted_at", null);
      const { count, error } = await query;
      if (error) return null;
      return count ?? 0;
    } catch {
      return null;
    }
  }

  const usageRes = supabase
    ? await supabase.rpc("get_usage_summary").then(
        (res) => res,
        () => ({ data: null, error: { message: "unavailable" } }),
      )
    : { data: null, error: { message: "unavailable" } };

  const visitsRes = supabase
    ? await supabase.from("site_stats").select("total_visits").eq("id", 1).maybeSingle()
    : { data: null };

  const [announcements, festivals, deities, videos, albums, images, overrides] =
    await Promise.all([
      countRows("announcements"),
      countRows("festivals"),
      countRows("deities"),
      countRows("youtube_videos"),
      countRows("gallery_albums"),
      countRows("gallery_images"),
      countRows("panchangam_overrides", false),
    ]);

  const usageData = (usageRes.data ?? null) as {
    database_bytes?: number;
    storage_bytes?: number;
    storage_objects?: number;
  } | null;
  const usageError = usageRes.error;
  const databaseBytes = usageData?.database_bytes != null ? Number(usageData.database_bytes) : null;
  const storageBytes = usageData?.storage_bytes != null ? Number(usageData.storage_bytes) : null;
  const storageObjects = usageData?.storage_objects != null ? Number(usageData.storage_objects) : null;
  const totalVisits = visitsRes.data?.total_visits != null ? Number(visitsRes.data.total_visits) : null;

  const countCards: Array<{ label: string; value: number | null; icon: React.ReactNode }> = [
    { label: isTe ? "సందర్శనలు (మొత్తం)" : "Site Visits (all time)", value: totalVisits, icon: <Eye className="h-4 w-4 text-gold" /> },
    { label: isTe ? "ప్రకటనలు" : "Announcements", value: announcements, icon: <Megaphone className="h-4 w-4 text-gold" /> },
    { label: isTe ? "పండుగలు" : "Festivals", value: festivals, icon: <CalendarDays className="h-4 w-4 text-gold" /> },
    { label: isTe ? "దేవతలు" : "Deities", value: deities, icon: <Sparkles className="h-4 w-4 text-gold" /> },
    { label: isTe ? "వీడియోలు" : "Videos", value: videos, icon: <PlayCircle className="h-4 w-4 text-gold" /> },
    { label: isTe ? "ఫోటో ఆల్బమ్‌లు" : "Photo Albums", value: albums, icon: <Images className="h-4 w-4 text-gold" /> },
    { label: isTe ? "ప్రచురించిన ఫోటోలు" : "Photos Published", value: images, icon: <Images className="h-4 w-4 text-gold" /> },
    { label: isTe ? "పంచాంగ సవరణలు" : "Panchangam Overrides", value: overrides, icon: <Sun className="h-4 w-4 text-gold" /> },
  ];

  return (
    <>
      <PageHeader
        title={isTe ? "వినియోగ వివరాలు" : "Usage Dashboard"}
        subtitle={
          isTe
            ? "వెబ్‌సైట్ యొక్క Supabase మరియు Vercel వినియోగం — ఉచిత పరిమితులతో పోల్చి."
            : "Live website usage for Supabase and Vercel, compared against the free-tier limits. No login needed."
        }
      />
      <PageContainer>
        <div className="space-y-6">
          {usageError ? (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              Live size numbers are not available yet. Run migration{" "}
              <code>supabase/migrations/0012_usage_stats.sql</code> in the Supabase SQL Editor,
              then refresh this page.
            </div>
          ) : null}

          {/* Supabase */}
          <section className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
                <Database className="h-5 w-5 text-gold" /> Supabase — Database &amp; Storage
              </h2>
              <div className="flex flex-wrap gap-2">
                <a
                  href={supabaseUsageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-maroon/30 px-3 py-1.5 text-xs font-semibold text-maroon transition hover:bg-sand"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Supabase Usage
                </a>
                <a
                  href={supabaseStorageUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-maroon/30 px-3 py-1.5 text-xs font-semibold text-maroon transition hover:bg-sand"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Storage Buckets
                </a>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-sand/80 bg-ivory/60 p-4">
                <p className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-stone-800">Database Size</span>
                  <span className="font-bold text-maroon">
                    {databaseBytes != null ? formatBytes(databaseBytes) : "—"}
                  </span>
                </p>
                <div className="mt-2">
                  {databaseBytes != null ? (
                    <UsageBar used={databaseBytes} limit={DB_LIMIT_BYTES} unit="500 MB" />
                  ) : (
                    <p className="text-xs text-stone-500">Run migration 0012 to see live size.</p>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-sand/80 bg-ivory/60 p-4">
                <p className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-stone-800">
                    File Storage (gallery)
                    {storageObjects != null ? (
                      <span className="ml-1 text-xs font-normal text-stone-500">
                        · {storageObjects.toLocaleString("en-IN")} files
                      </span>
                    ) : null}
                  </span>
                  <span className="font-bold text-maroon">
                    {storageBytes != null ? formatBytes(storageBytes) : "—"}
                  </span>
                </p>
                <div className="mt-2">
                  {storageBytes != null ? (
                    <UsageBar used={storageBytes} limit={STORAGE_LIMIT_BYTES} unit="1 GB" />
                  ) : (
                    <p className="text-xs text-stone-500">Run migration 0012 to see live size.</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-ivory p-3.5 text-xs leading-relaxed text-stone-600">
              <Download className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <p>
                <strong className="text-stone-800">Egress / bandwidth (5 GB/month free)</strong>{" "}
                and exact billing-period usage are shown in the Supabase Usage page linked above —
                they can&apos;t be read from the database itself.
              </p>
            </div>
          </section>

          {/* Vercel */}
          <section className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
                <HardDrive className="h-5 w-5 text-gold" /> Vercel — Hosting &amp; Bandwidth
              </h2>
              <a
                href="https://vercel.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-maroon/30 px-3 py-1.5 text-xs font-semibold text-maroon transition hover:bg-sand"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Vercel Dashboard
              </a>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Fast Data Transfer", limit: "100 GB / month" },
                { label: "CDN Requests", limit: "1,000,000 / month" },
                { label: "Function Invocations", limit: "1,000,000 / month" },
                { label: "Image Transformations", limit: "5,000 / month" },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-sand/80 bg-ivory/60 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-stone-900">{item.limit}</p>
                  <p className="mt-0.5 text-[11px] text-stone-500">Free Hobby limit</p>
                </div>
              ))}
            </div>

            <p className="text-xs leading-relaxed text-stone-600">
              Live Vercel numbers (bandwidth, requests, function usage) are available in your{" "}
              <a
                href="https://vercel.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-maroon underline"
              >
                Vercel Usage dashboard
              </a>
              . Exceeding a Hobby limit pauses the deployment (no charges) until the limit resets.
            </p>
          </section>

          {/* Content & visits */}
          <section className="rounded-2xl border border-sand bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 font-serif text-xl font-bold text-maroon">
              <Gauge className="h-5 w-5 text-gold" />
              {isTe ? "సందర్శనలు & కంటెంట్" : "Visits & Content"}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {countCards.map((card) => (
                <div key={card.label} className="rounded-xl border border-sand/80 bg-ivory/60 p-3.5">
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                    {card.icon} {card.label}
                  </p>
                  <p className="mt-1 font-serif text-2xl font-bold text-maroon">
                    {card.value != null ? card.value.toLocaleString("en-IN") : "—"}
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-stone-500">
              Free-tier limits for reference: Supabase DB 500 MB · Storage 1 GB · Egress{" "}
              {EGRESS_LIMIT_GB} GB/month — Vercel Transfer 100 GB/month. Bars above turn amber at
              70% and red at 85% of the Supabase size limits.
            </p>
          </section>
        </div>
      </PageContainer>
    </>
  );
}
