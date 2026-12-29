import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";

async function translateWithGemini(
  apiKey: string,
  text: string,
  fromCode: "en" | "te",
  toCode: "en" | "te",
): Promise<string | null> {
  const from = fromCode === "te" ? "Telugu" : "English";
  const to = toCode === "te" ? "Telugu" : "English";
  const prompt =
    `Translate the following Hindu temple website text from ${from} to ${to}.\n` +
    `Use natural, respectful, grammatically accurate ${to} suitable for a South Indian Hanuman temple announcement or schedule.\n` +
    `Preserve temple terms, deity names, dates, and timings accurately. Return ONLY the translated text with no quotes or explanation.\n\n` +
    text;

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
  if (!res.ok) return null;
  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
}

async function translateWithMyMemory(
  text: string,
  fromCode: "en" | "te",
  toCode: "en" | "te",
): Promise<string> {
  // MyMemory free tier accepts up to ~500 chars per request; split cleanly by lines/chunks.
  const chunks: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.length <= 450) {
      chunks.push(line);
    } else {
      for (let i = 0; i < line.length; i += 450) {
        chunks.push(line.slice(i, i + 450));
      }
    }
  }

  const out: string[] = [];
  for (const chunk of chunks) {
    if (!chunk.trim()) {
      out.push("");
      continue;
    }
    const url =
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}` +
      `&langpair=${fromCode}|${toCode}&de=vvanjaneyatemple@gmail.com`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`MyMemory API error (${res.status})`);
    const data = (await res.json()) as {
      responseData?: { translatedText?: string };
    };
    out.push(data.responseData?.translatedText?.trim() || chunk);
  }
  return out.join("\n").trim();
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: { text?: string; from?: string; to?: string };
  try {
    body = (await request.json()) as { text?: string; from?: string; to?: string };
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text = (body.text ?? "").trim();
  const fromCode: "en" | "te" = body.from === "te" ? "te" : "en";
  const toCode: "en" | "te" = body.to === "te" ? "te" : "en";

  if (!text) {
    return NextResponse.json({ error: "No text provided" }, { status: 400 });
  }
  if (text.length > 4000) {
    return NextResponse.json({ error: "Text is too long (max 4000 chars)" }, { status: 400 });
  }

  try {
    // 1. Try Gemini if configured
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (apiKey) {
      const geminiResult = await translateWithGemini(apiKey, text, fromCode, toCode);
      if (geminiResult) {
        return NextResponse.json({ translated: geminiResult, provider: "gemini" });
      }
    }

    // 2. Free fallback: MyMemory (no API key or billing required)
    const fallbackResult = await translateWithMyMemory(text, fromCode, toCode);
    return NextResponse.json({ translated: fallbackResult, provider: "mymemory" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Translation request failed" },
      { status: 500 },
    );
  }
}
