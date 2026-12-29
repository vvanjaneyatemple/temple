"use client";

import { useRef, useState } from "react";
import { Languages } from "lucide-react";

export interface FieldPair {
  enName: string;
  teName: string;
}

export function TranslateBar({ pairs }: { pairs: FieldPair[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState<"en-to-te" | "te-to-en" | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function run(direction: "en-to-te" | "te-to-en") {
    const form = ref.current?.closest("form");
    if (!form) return;

    const from = direction === "en-to-te" ? "en" : "te";
    const to = direction === "en-to-te" ? "te" : "en";

    const tasks: Array<{
      target: HTMLInputElement | HTMLTextAreaElement;
      text: string;
    }> = [];

    for (const pair of pairs) {
      const srcName = from === "en" ? pair.enName : pair.teName;
      const dstName = to === "en" ? pair.enName : pair.teName;
      const srcEl = form.elements.namedItem(srcName) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | null;
      const dstEl = form.elements.namedItem(dstName) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | null;
      if (srcEl && dstEl && srcEl.value.trim()) {
        tasks.push({ target: dstEl, text: srcEl.value.trim() });
      }
    }

    if (tasks.length === 0) {
      setStatus(
        from === "en"
          ? "Type something in the English field(s) first."
          : "Type something in the Telugu field(s) first.",
      );
      return;
    }

    setBusy(direction);
    setStatus(null);
    try {
      for (const task of tasks) {
        const res = await fetch("/api/admin/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: task.text, from, to }),
        });
        const data = (await res.json()) as { translated?: string; error?: string };
        if (!res.ok || !data.translated) {
          throw new Error(data.error || "Translation failed");
        }
        task.target.value = data.translated;
      }
      setStatus(
        to === "te"
          ? "Filled Telugu translation — please review before saving."
          : "Filled English translation — please review before saving.",
      );
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Translation failed");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div ref={ref} className="flex flex-wrap items-center gap-2 rounded-xl bg-ivory px-3 py-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-maroon">
        <Languages className="h-3.5 w-3.5" />
        Auto-translate:
      </span>
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => run("en-to-te")}
        className="rounded-lg border border-maroon/30 bg-white px-2.5 py-1 text-xs font-semibold text-maroon transition hover:bg-sand disabled:opacity-50"
      >
        {busy === "en-to-te" ? "Translating..." : "English → తెలుగు"}
      </button>
      <button
        type="button"
        disabled={busy !== null}
        onClick={() => run("te-to-en")}
        className="rounded-lg border border-maroon/30 bg-white px-2.5 py-1 text-xs font-semibold text-maroon transition hover:bg-sand disabled:opacity-50"
      >
        {busy === "te-to-en" ? "Translating..." : "తెలుగు → English"}
      </button>
      {status ? <span className="text-xs text-stone-600">{status}</span> : null}
    </div>
  );
}
