import { NextResponse } from "next/server";
import { refreshLiveStatus } from "@/lib/youtube-live";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Vercel Cron target (every 5 minutes in vercel.json; Hobby plan
 * job-frequency limits still apply). Protected by CRON_SECRET when configured.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (secret) {
    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const result = await refreshLiveStatus();

  return NextResponse.json(result, { status: result.error && !process.env.YOUTUBE_API_KEY ? 503 : 200 });
}
