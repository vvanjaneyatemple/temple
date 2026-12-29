import { requireSuperAdmin } from "@/lib/auth/require-admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TranslateBar } from "@/components/admin/translate-bar";
import { DEFAULT_POOJA_COSTS, type PoojaCostItem } from "@/lib/sample-data";
import {
  createPooja,
  deletePooja,
  saveOpeningHours,
  savePoojaCosts,
  setPoojaStatus,
  updatePooja,
} from "@/features/poojas/actions";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function AdminPoojasPage() {
  await requireSuperAdmin();
  const supabase = await createSupabaseServerClient();

  const [{ data: hours }, { data: poojas }, { data: costRow }] = await Promise.all([
    supabase
      .from("weekly_opening_hours")
      .select("*")
      .is("deleted_at", null)
      .order("weekday", { ascending: true }),
    supabase
      .from("pooja_schedule")
      .select("*")
      .is("deleted_at", null)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "pooja_seva_costs")
      .eq("language", "all")
      .is("deleted_at", null)
      .maybeSingle(),
  ]);

  const savedCosts = (costRow?.setting_value as { items?: PoojaCostItem[] } | null)?.items;
  const poojaCosts = savedCosts && savedCosts.length > 0 ? savedCosts : DEFAULT_POOJA_COSTS;

  const hoursMap = new Map((hours ?? []).map((h) => [h.weekday, h]));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#7A1C1C]">Pooja Schedule &amp; Timings</h1>
        <p className="mt-1 text-sm text-[#6B5A4E]">
          Update daily temple opening hours, seva costs, and weekly or special poojas.
        </p>
      </div>

      {/* Pooja & Seva Cost Table */}
      <form action={savePoojaCosts} className="space-y-3 rounded-2xl border border-[#E5D5C0] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#2D1A12]">Pooja &amp; Seva Costs (₹)</h2>
          <button
            type="submit"
            className="rounded-lg bg-[#D9531E] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#b84315]"
          >
            Save Costs
          </button>
        </div>
        <div className="space-y-2">
          {[...poojaCosts, { nameTe: "", nameEn: "", amount: 0, noteEn: "" }].map((item, idx) => (
            <div
              key={idx}
              className="grid gap-2 rounded-xl border border-[#E5D5C0]/70 bg-[#FAF6F0]/50 p-2.5 sm:grid-cols-4"
            >
              <input
                name="cost_name_te"
                defaultValue={item.nameTe}
                placeholder="Telugu name"
                className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                name="cost_name_en"
                defaultValue={item.nameEn}
                placeholder="English name (blank = skip)"
                className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                name="cost_note_en"
                defaultValue={item.noteEn ?? ""}
                placeholder="Occasion / note (optional)"
                className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                name="cost_amount"
                type="number"
                min={0}
                defaultValue={item.amount || ""}
                placeholder="₹ Amount"
                className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs font-semibold"
              />
            </div>
          ))}
        </div>
      </form>

      {/* Opening Hours */}
      <section className="space-y-3 rounded-2xl border border-[#E5D5C0] bg-white p-5">
        <h2 className="text-base font-bold text-[#2D1A12]">Weekly Opening Hours</h2>
        <div className="space-y-2">
          {WEEKDAYS.map((day, idx) => {
            const row = hoursMap.get(idx);
            const isExtended = idx === 2 || idx === 6;
            return (
              <form
                key={day}
                action={saveOpeningHours}
                className="grid items-center gap-2 rounded-xl border border-[#E5D5C0]/70 bg-[#FAF6F0]/50 p-3 sm:grid-cols-6"
              >
                <input type="hidden" name="weekday" value={idx} />
                <span className="text-sm font-semibold text-[#2D1A12]">{day}</span>
                <input
                  name="morning_open"
                  type="time"
                  defaultValue={(row?.morning_open ?? "06:00").slice(0, 5)}
                  className="rounded-lg border border-[#E5D5C0] bg-white px-2 py-1 text-xs"
                />
                <input
                  name="morning_close"
                  type="time"
                  defaultValue={(row?.morning_close ?? (isExtended ? "12:00" : "11:00")).slice(0, 5)}
                  className="rounded-lg border border-[#E5D5C0] bg-white px-2 py-1 text-xs"
                />
                <input
                  name="evening_open"
                  type="time"
                  defaultValue={(row?.evening_open ?? "18:00").slice(0, 5)}
                  className="rounded-lg border border-[#E5D5C0] bg-white px-2 py-1 text-xs"
                />
                <input
                  name="evening_close"
                  type="time"
                  defaultValue={(row?.evening_close ?? (isExtended ? "21:00" : "20:00")).slice(0, 5)}
                  className="rounded-lg border border-[#E5D5C0] bg-white px-2 py-1 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#D9531E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b84315]"
                >
                  Save
                </button>
              </form>
            );
          })}
        </div>
      </section>

      {/* Add Pooja */}
      <form action={createPooja} className="space-y-4 rounded-2xl border border-[#E5D5C0] bg-white p-5">
        <h2 className="text-base font-bold text-[#2D1A12]">Add Pooja</h2>
        <TranslateBar pairs={[{ enName: "pooja_name_en", teName: "pooja_name_te" }]} />
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Pooja Name (Telugu)
            </label>
            <input
              name="pooja_name_te"
              placeholder="ఆకుపూజ / అభిషేకం"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Pooja Name (English)
            </label>
            <input
              name="pooja_name_en"
              placeholder="Aaku Pooja / Abhishekam"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Type
            </label>
            <select
              name="kind"
              defaultValue="daily"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            >
              <option value="daily">Daily / Weekly</option>
              <option value="special">Special Date</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
                Weekday (optional)
              </label>
              <select
                name="weekday"
                defaultValue=""
                className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
              >
                <option value="">Every day</option>
                {WEEKDAYS.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
                Start Time
              </label>
              <input
                name="start_time"
                type="time"
                className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Special Date (if Special)
            </label>
            <input
              name="special_date"
              type="date"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-[#6B5A4E]">
              Status
            </label>
            <select
              name="status"
              defaultValue="published"
              className="mt-1 w-full rounded-lg border border-[#E5D5C0] px-3 py-2 text-sm"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#D9531E] px-4 py-2 text-sm font-semibold text-white hover:bg-[#b84315]"
        >
          Save Pooja
        </button>
      </form>

      {/* Existing Poojas */}
      <div className="space-y-2">
        {(poojas ?? []).length === 0 ? (
          <p className="rounded-xl border border-dashed border-[#E5D5C0] bg-white p-6 text-center text-sm text-[#6B5A4E]">
            No custom pooja entries yet. Built-in weekly &amp; monthly pooja schedules are displayed on the public site.
          </p>
        ) : (
          (poojas ?? []).map((p) => (
            <div
              key={p.id}
              className="space-y-3 rounded-xl border border-[#E5D5C0] bg-white p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#2D1A12]">
                    {p.pooja_name_te || p.pooja_name_en}
                    {p.pooja_name_en && p.pooja_name_te ? ` (${p.pooja_name_en})` : ""}
                  </p>
                  <p className="text-xs text-[#6B5A4E]">
                    {p.kind}
                    {p.start_time ? ` · ${String(p.start_time).slice(0, 5)}` : ""}
                    {p.special_date ? ` · ${p.special_date}` : ""}
                    {` · ${p.status}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  <form action={setPoojaStatus}>
                    <input type="hidden" name="id" value={p.id} />
                    <input
                      type="hidden"
                      name="status"
                      value={p.status === "published" ? "draft" : "published"}
                    />
                    <button
                      type="submit"
                      className="rounded-lg border border-[#E5D5C0] px-3 py-1.5 text-xs font-semibold text-[#2D1A12] hover:bg-[#FAF6F0]"
                    >
                      {p.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                  </form>
                  <form action={deletePooja}>
                    <input type="hidden" name="id" value={p.id} />
                    <button
                      type="submit"
                      className="rounded-lg border border-[#7A1C1C]/30 px-3 py-1.5 text-xs font-semibold text-[#7A1C1C] hover:bg-[#7A1C1C]/5"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              </div>
              <details className="rounded-lg border border-[#E5D5C0]/70 bg-[#FAF6F0]/60 px-3 py-2">
                <summary className="cursor-pointer text-xs font-semibold text-[#7A1C1C]">
                  Edit Pooja
                </summary>
                <form action={updatePooja} className="mt-3 space-y-3">
                  <input type="hidden" name="id" value={p.id} />
                  <TranslateBar pairs={[{ enName: "pooja_name_en", teName: "pooja_name_te" }]} />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <input
                      name="pooja_name_te"
                      defaultValue={p.pooja_name_te ?? ""}
                      placeholder="Telugu name"
                      className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      name="pooja_name_en"
                      defaultValue={p.pooja_name_en ?? ""}
                      placeholder="English name"
                      className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <select
                      name="kind"
                      defaultValue={p.kind}
                      className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="daily">Daily / Weekly</option>
                      <option value="special">Special Date</option>
                    </select>
                    <input
                      name="start_time"
                      type="time"
                      defaultValue={p.start_time ? String(p.start_time).slice(0, 5) : ""}
                      className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      name="special_date"
                      type="date"
                      defaultValue={p.special_date ?? ""}
                      className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <select
                      name="status"
                      defaultValue={p.status}
                      className="rounded-lg border border-[#E5D5C0] bg-white px-2.5 py-1.5 text-xs"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#D9531E] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#b84315]"
                  >
                    Save Changes
                  </button>
                </form>
              </details>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
