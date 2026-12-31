import { NextResponse } from "next/server";
import { createSupabasePublicClient } from "@/lib/supabase/public";

export async function GET() {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("site_stats")
      .select("total_visits")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ visits: null });
    }
    return NextResponse.json({ visits: Number(data.total_visits) });
  } catch {
    return NextResponse.json({ visits: null });
  }
}

export async function POST() {
  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase.rpc("increment_site_visits");

    if (error || data === null || data === undefined) {
      return NextResponse.json({ visits: null });
    }
    return NextResponse.json({ visits: Number(data) });
  } catch {
    return NextResponse.json({ visits: null });
  }
}
