import { createSupabasePublicClient } from "@/lib/supabase/public";
import {
  calculatePanchangam,
  getTodayIstDateString,
  isValidDateString,
  type PanchangamData,
} from "@/lib/panchangam";

export async function getPanchangamForDate(dateStr?: string): Promise<PanchangamData> {
  const targetDate = dateStr && isValidDateString(dateStr) ? dateStr : getTodayIstDateString();
  const base = calculatePanchangam(targetDate);

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("panchangam_overrides")
      .select(
        "tithi_te, tithi_en, nakshatra_te, nakshatra_en, masa_te, masa_en, festival_te, festival_en, notes_te, notes_en",
      )
      .eq("panchangam_date", targetDate)
      .eq("status", "published")
      .maybeSingle();

    if (error || !data) return base;

    const merged: PanchangamData = {
      ...base,
      hasOverride: true,
    };

    if (data.tithi_te || data.tithi_en) {
      merged.tithi = {
        te: data.tithi_te || data.tithi_en || base.tithi.te,
        en: data.tithi_en || data.tithi_te || base.tithi.en,
      };
      merged.tithiEndTime = null;
    }

    if (data.nakshatra_te || data.nakshatra_en) {
      merged.nakshatra = {
        te: data.nakshatra_te || data.nakshatra_en || base.nakshatra.te,
        en: data.nakshatra_en || data.nakshatra_te || base.nakshatra.en,
      };
      merged.nakshatraEndTime = null;
    }

    if (data.masa_te || data.masa_en) {
      merged.masa = {
        te: data.masa_te || data.masa_en || base.masa.te,
        en: data.masa_en || data.masa_te || base.masa.en,
      };
    }

    if (data.festival_te || data.festival_en) {
      merged.festival = {
        te: data.festival_te || data.festival_en || "",
        en: data.festival_en || data.festival_te || "",
      };
    }

    if (data.notes_te || data.notes_en) {
      merged.notes = {
        te: data.notes_te || data.notes_en || "",
        en: data.notes_en || data.notes_te || "",
      };
    }

    return merged;
  } catch {
    return base;
  }
}
