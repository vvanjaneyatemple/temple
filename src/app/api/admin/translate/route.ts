import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured in environment variables." },
      { status: 503 },
    );
  }

  let body: { text?: string; from?: string; to?: string };
  try {
    body = (await request.json()) as { text?: string; from?: string; to?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = (body.text ?? "").trim();
  const from = body.from === "te" ? "Telugu" : "English";
  const to = body.to === "te" ? "Telugu" : "English";

  if (!text) {
    return NextResponse.json({ error: "No text provided" }, { status: 400 });
  }
  if (text.length > 4000) {
    return NextResponse.json({ error: "Text is too long (max 4000 chars)" }, { status: 400 });
  }

  const prompt =
    `Translate the following Hindu temple website text from ${from} to ${to}.\n` +
    `Use natural, respectful, grammatically accurate ${to} suitable for a South Indian Hanuman temple announcement or schedule.\n` +
    `Preserve temple terms, deity names, dates, and timings accurately. Return ONLY the translated text with no quotes or explanation.\n\n` +
    text;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.2 },
        }),
      },
    );

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json(
        { error: `Gemini API error (${res.status}): ${errText.slice(0, 200)}` },
        { status: 502 },
      );
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const translated = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!translated) {
      return NextResponse.json({ error: "Empty translation returned" }, { status: 502 });
    }

    return NextResponse.json({ translated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Translation request failed" },
      { status: 500 },
    );
  }
}
