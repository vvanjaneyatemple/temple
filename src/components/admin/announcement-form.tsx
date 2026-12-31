"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { TranslateBar } from "@/components/admin/translate-bar";

export interface AnnouncementFormState {
  error?: string;
  ok?: boolean;
}

export function AnnouncementForm({
  action,
  today,
  mode,
  initial,
}: {
  action: (
    prevState: AnnouncementFormState,
    formData: FormData,
  ) => Promise<AnnouncementFormState>;
  today: string;
  mode: "create" | "edit";
  initial?: {
    id?: string;
    title_te?: string | null;
    title_en?: string | null;
    content_te?: string | null;
    content_en?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    status?: string | null;
    is_important?: boolean | null;
  };
}) {
  const [state, formAction, pending] = useActionState<AnnouncementFormState, FormData>(action, {});
  const [clientError, setClientError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState(initial?.start_date || today);
  const [endDate, setEndDate] = useState(initial?.end_date || "");

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const fd = new FormData(e.currentTarget);
    const titleTe = String(fd.get("title_te") ?? "").trim();
    const titleEn = String(fd.get("title_en") ?? "").trim();
    const start = String(fd.get("start_date") ?? "").trim();
    const end = String(fd.get("end_date") ?? "").trim();

    if (!titleTe && !titleEn) {
      e.preventDefault();
      setClientError("Please enter a title in Telugu or English.");
      return;
    }
    if (!start) {
      e.preventDefault();
      setClientError("Please choose a Start Date.");
      return;
    }
    if (start < today && (!end || end < today)) {
      e.preventDefault();
      setClientError(
        `Date cannot be in the past (${start} is before today ${today}). Choose today or a future date so devotees can see this announcement.`,
      );
      return;
    }
    if (end && end < start) {
      e.preventDefault();
      setClientError("End Date cannot be earlier than Start Date.");
      return;
    }

    setClientError(null);
  }

  const displayError = clientError || state?.error;
  const isCreate = mode === "create";
  const inputCls = isCreate
    ? "mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
    : "w-full rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs text-stone-900";

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-3">
      {initial?.id ? <input type="hidden" name="id" value={initial.id} /> : null}

      <TranslateBar
        pairs={[
          { enName: "title_en", teName: "title_te" },
          { enName: "content_en", teName: "content_te" },
        ]}
      />

      {displayError ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{displayError}</span>
        </div>
      ) : null}

      {!displayError && state?.ok ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{isCreate ? "Announcement added." : "Changes saved."}</span>
        </div>
      ) : null}

      <div className={isCreate ? "grid gap-4 md:grid-cols-2" : "grid gap-2 sm:grid-cols-2"}>
        <div>
          {isCreate ? (
            <label className="block text-sm font-medium text-stone-700">Title (Telugu)</label>
          ) : null}
          <input
            name="title_te"
            defaultValue={initial?.title_te ?? ""}
            placeholder={isCreate ? "ప్రకటన శీర్షిక" : "Title (Telugu)"}
            className={inputCls}
          />
        </div>
        <div>
          {isCreate ? (
            <label className="block text-sm font-medium text-stone-700">Title (English)</label>
          ) : null}
          <input
            name="title_en"
            defaultValue={initial?.title_en ?? ""}
            placeholder={isCreate ? "Announcement title" : "Title (English)"}
            className={inputCls}
          />
        </div>
        <div>
          {isCreate ? (
            <label className="block text-sm font-medium text-stone-700">Content (Telugu)</label>
          ) : null}
          <textarea
            name="content_te"
            rows={isCreate ? 3 : 2}
            defaultValue={initial?.content_te ?? ""}
            placeholder={isCreate ? "" : "Details (Telugu)"}
            className={inputCls}
          />
        </div>
        <div>
          {isCreate ? (
            <label className="block text-sm font-medium text-stone-700">Content (English)</label>
          ) : null}
          <textarea
            name="content_en"
            rows={isCreate ? 3 : 2}
            defaultValue={initial?.content_en ?? ""}
            placeholder={isCreate ? "" : "Details (English)"}
            className={inputCls}
          />
        </div>
        <div>
          <label
            className={
              isCreate
                ? "block text-sm font-medium text-stone-700"
                : "block text-[11px] font-medium text-stone-600"
            }
          >
            Start Date *
          </label>
          <input
            type="date"
            name="start_date"
            required
            min={today}
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setClientError(null);
            }}
            className={inputCls}
          />
        </div>
        <div>
          <label
            className={
              isCreate
                ? "block text-sm font-medium text-stone-700"
                : "block text-[11px] font-medium text-stone-600"
            }
          >
            End Date (optional)
          </label>
          <input
            type="date"
            name="end_date"
            min={startDate || today}
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setClientError(null);
            }}
            className={inputCls}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <select
          name="status"
          defaultValue={initial?.status ?? "published"}
          className={
            isCreate
              ? "rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900"
              : "rounded-lg border border-sand bg-white px-2.5 py-1.5 text-xs text-stone-900"
          }
        >
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <label
          className={
            isCreate
              ? "flex items-center gap-2 text-sm text-stone-700"
              : "flex items-center gap-1.5 text-xs text-stone-700"
          }
        >
          <input
            type="checkbox"
            name="is_important"
            defaultChecked={Boolean(initial?.is_important)}
          />
          Pin as important
        </label>

        <button
          type="submit"
          disabled={pending}
          className={
            isCreate
              ? "rounded-full bg-maroon px-6 py-2 text-sm font-semibold text-white transition hover:bg-maroon-dark disabled:opacity-60"
              : "rounded-full bg-maroon px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-maroon-dark disabled:opacity-60"
          }
        >
          {pending ? "Saving…" : isCreate ? "Add Announcement" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
