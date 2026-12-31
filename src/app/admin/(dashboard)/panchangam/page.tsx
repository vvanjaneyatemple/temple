import { requireAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TranslateBar } from "@/components/admin/translate-bar";
import { calculatePanchangam, getTodayIstDateString } from "@/lib/panchangam";
import {
  deletePanchangamOverride,
  upsertPanchangamOverride,
} from "@/features/panchangam/actions";

export default async function AdminPanchangamPage() {
  await requireAdmin();
  const supabase = await createSupabaseServerClient();

  const today = getTodayIstDateString();
  const calculatedToday = calculatePanchangam(today);

  const { data: rows, error } = await supabase
    .from("panchangam_overrides")
    .select(
      "id, panchangam_date, tithi_te, tithi_en, nakshatra_te, nakshatra_en, masa_te, masa_en, festival_te, festival_en, notes_te, notes_en, status, updated_at",
    )
    .order("panchangam_date", { ascending: false })
    .limit(60);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-maroon">Panchangam Overrides</h1>
        <p className="mt-1 text-sm text-stone-600">
          Daily Panchangam is automatically calculated for Hyderabad. Add an override below for any
          date to highlight a festival/vratam, add a temple note, or adjust Tithi/Nakshatra/Masa.
        </p>
      </div>

      {/* Live Preview of Today's Auto-calculated Panchangam */}
      <div className="rounded-2xl border border-sand bg-ivory p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-maroon">
          Auto-calculated for Today ({today} · Hyderabad)
        </p>
        <div className="mt-3 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="block text-xs text-stone-500">Masa &amp; Paksha</span>
            <span className="font-semibold text-stone-900">
              {calculatedToday.masa.en} · {calculatedToday.paksha.en}
            </span>
          </div>
          <div>
            <span className="block text-xs text-stone-500">Tithi</span>
            <span className="font-semibold text-stone-900">
              {calculatedToday.tithi.en} ({calculatedToday.tithi.te})
            </span>
          </div>
          <div>
            <span className="block text-xs text-stone-500">Nakshatra</span>
            <span className="font-semibold text-stone-900">
              {calculatedToday.nakshatra.en} ({calculatedToday.nakshatra.te})
            </span>
          </div>
          <div>
            <span className="block text-xs text-stone-500">Sunrise / Rahu Kalam</span>
            <span className="font-semibold text-stone-900">
              {calculatedToday.sunrise} · {calculatedToday.rahuKalam}
            </span>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Database table <code>panchangam_overrides</code> is not ready yet. Run migration{" "}
          <code>supabase/migrations/0010_panchangam_overrides.sql</code> in Supabase SQL Editor.
        </div>
      ) : null}

      {/* Add / Update Override Form */}
      <form
        action={upsertPanchangamOverride}
        className="space-y-4 rounded-2xl border border-sand bg-white p-6 shadow-sm"
      >
        <h2 className="font-serif text-xl font-bold text-maroon">Add or Update Date Override</h2>
        <p className="text-xs text-stone-500">
          Leave Tithi, Nakshatra, or Masa blank to keep the auto-calculated astronomical values.
          Submitting an existing date will update that date&apos;s override.
        </p>

        <TranslateBar
          pairs={[
            { enName: "festival_en", teName: "festival_te" },
            { enName: "notes_en", teName: "notes_te" },
            { enName: "tithi_en", teName: "tithi_te" },
            { enName: "nakshatra_en", teName: "nakshatra_te" },
            { enName: "masa_en", teName: "masa_te" },
          ]}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">Date *</label>
            <input
              type="date"
              name="panchangam_date"
              required
              defaultValue={today}
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">Status</label>
            <select
              name="status"
              defaultValue="published"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Festival / Vratam (Telugu)
            </label>
            <input
              name="festival_te"
              placeholder="ఉదా: వైకుంఠ ఏకాదశి / సంకష్టహర చతుర్థి"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Festival / Vratam (English)
            </label>
            <input
              name="festival_en"
              placeholder="e.g. Vaikuntha Ekadashi / Sankashti Chaturthi"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700">
              Temple Special Note (Telugu)
            </label>
            <textarea
              name="notes_te"
              rows={2}
              placeholder="ప్రత్యేక అభిషేకం లేదా పూజా సమయం"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Temple Special Note (English)
            </label>
            <textarea
              name="notes_en"
              rows={2}
              placeholder="Special abhishekam or pooja timing"
              className="mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
            />
          </div>
        </div>

        <details className="rounded-xl border border-sand/80 bg-ivory/60 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-maroon">
            Optional: Override Tithi, Nakshatra, or Masa
          </summary>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-stone-700">Tithi (Telugu)</label>
              <input
                name="tithi_te"
                placeholder="ఉదా: ఏకాదశి"
                className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">Tithi (English)</label>
              <input
                name="tithi_en"
                placeholder="e.g. Ekadashi"
                className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Nakshatra (Telugu)
              </label>
              <input
                name="nakshatra_te"
                placeholder="ఉదా: రోహిణి"
                className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Nakshatra (English)
              </label>
              <input
                name="nakshatra_en"
                placeholder="e.g. Rohini"
                className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">Masa (Telugu)</label>
              <input
                name="masa_te"
                placeholder="ఉదా: కార్తీక మాసం"
                className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-stone-700">Masa (English)</label>
              <input
                name="masa_en"
                placeholder="e.g. Kartika Masa"
                className="mt-1 w-full rounded-xl border border-sand bg-white px-3 py-1.5 text-sm text-stone-900"
              />
            </div>
          </div>
        </details>

        <button
          type="submit"
          className="rounded-full bg-maroon px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-maroon-dark"
        >
          Save Override
        </button>
      </form>

      {/* Existing Overrides List */}
      <div className="space-y-3">
        <h2 className="font-serif text-xl font-bold text-maroon">Saved Overrides</h2>
        {!rows || rows.length === 0 ? (
          <p className="rounded-2xl border border-sand bg-white p-6 text-sm text-stone-500">
            No overrides saved yet. All dates currently use the auto-calculated Panchangam.
          </p>
        ) : (
          <div className="space-y-3">
            {rows.map((row) => (
              <div
                key={row.id}
                className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-sand bg-white p-5 shadow-sm"
              >
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-base font-bold text-maroon">
                      {row.panchangam_date}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        row.status === "published"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {row.status}
                    </span>
                  </div>
                  {row.festival_en || row.festival_te ? (
                    <p className="font-semibold text-stone-900">
                      Festival: {row.festival_en || row.festival_te}
                      {row.festival_te && row.festival_en ? ` (${row.festival_te})` : ""}
                    </p>
                  ) : null}
                  {row.notes_en || row.notes_te ? (
                    <p className="text-stone-600">{row.notes_en || row.notes_te}</p>
                  ) : null}
                  {row.tithi_en || row.tithi_te || row.nakshatra_en || row.nakshatra_te ? (
                    <p className="text-xs text-stone-500">
                      Overrides:{" "}
                      {[
                        row.masa_en || row.masa_te ? `Masa: ${row.masa_en || row.masa_te}` : null,
                        row.tithi_en || row.tithi_te
                          ? `Tithi: ${row.tithi_en || row.tithi_te}`
                          : null,
                        row.nakshatra_en || row.nakshatra_te
                          ? `Nakshatra: ${row.nakshatra_en || row.nakshatra_te}`
                          : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                </div>

                <form action={deletePanchangamOverride}>
                  <input type="hidden" name="id" value={row.id} />
                  <button
                    type="submit"
                    className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    Delete
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
