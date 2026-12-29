"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, UploadCloud, XCircle } from "lucide-react";
import { checkImageHash, restoreImage, uploadPhoto } from "@/features/gallery/actions";

type ItemStatus =
  | "waiting"
  | "checking"
  | "converting"
  | "uploading"
  | "done"
  | "restored"
  | "exists"
  | "error";

interface Item {
  key: number;
  name: string;
  sizeKb: number;
  status: ItemStatus;
  message: string;
}

const STATUS_LABEL: Record<ItemStatus, string> = {
  waiting: "Waiting…",
  checking: "Checking duplicate…",
  converting: "Making small WebP copies…",
  uploading: "Uploading…",
  done: "Uploaded as draft",
  restored: "Already existed (deleted) — restored as draft",
  exists: "Duplicate — already in gallery, skipped",
  error: "Failed",
};

async function sha256Hex(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function canvasWebp(
  source: ImageBitmap,
  maxWidth: number,
  quality: number,
): Promise<Blob> {
  const scale = source.width > maxWidth ? maxWidth / source.width : 1;
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not available in this browser.");
  ctx.drawImage(source, 0, 0, width, height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("WebP conversion failed."))),
      "image/webp",
      quality,
    ),
  );
}

export function GalleryUpload({
  albums,
}: {
  albums: Array<{ id: string; label: string }>;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [albumId, setAlbumId] = useState(albums[0]?.id ?? "");
  const [captionTe, setCaptionTe] = useState("");
  const [captionEn, setCaptionEn] = useState("");
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);

  const patch = (key: number, status: ItemStatus, message = "") =>
    setItems((prev) => prev.map((it) => (it.key === key ? { ...it, status, message } : it)));

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    if (!albumId) {
      window.alert("Please create and choose an album first.");
      return;
    }
    const files = [...fileList];
    const baseKey = Date.now();
    const newItems: Item[] = files.map((file, i) => ({
      key: baseKey + i,
      name: file.name,
      sizeKb: Math.round(file.size / 1024),
      status: "waiting",
      message: "",
    }));
    setItems((prev) => [...newItems, ...prev]);
    setBusy(true);

    let changed = false;
    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i];
        const key = newItems[i].key;
        try {
          patch(key, "checking");
          const hash = await sha256Hex(file);
          const duplicate = await checkImageHash(hash);
          if (duplicate.exists && !duplicate.deleted) {
            patch(key, "exists");
            continue;
          }
          if (duplicate.exists && duplicate.deleted && duplicate.imageId) {
            await restoreImage(duplicate.imageId);
            patch(key, "restored");
            changed = true;
            continue;
          }

          patch(key, "converting");
          let bitmap: ImageBitmap;
          try {
            bitmap = await createImageBitmap(file);
          } catch {
            throw new Error(
              "This browser cannot read this photo format (HEIC/iPhone photos need conversion first). Please upload JPG/PNG/WebP.",
            );
          }
          try {
            const [thumb, display] = await Promise.all([
              canvasWebp(bitmap, 400, 0.75),
              canvasWebp(bitmap, 1600, 0.82),
            ]);

            patch(key, "uploading");
            const formData = new FormData();
            formData.set("album_id", albumId);
            formData.set("hash", hash);
            formData.set("display_file", display, "display.webp");
            formData.set("thumb_file", thumb, "thumb.webp");
            formData.set("filename", file.name);
            formData.set("mime_type", file.type || "image/jpeg");
            formData.set("file_size", String(file.size));
            formData.set("width", String(bitmap.width));
            formData.set("height", String(bitmap.height));
            formData.set("caption_te", captionTe);
            formData.set("caption_en", captionEn);
            await uploadPhoto(formData);
            patch(key, "done");
            changed = true;
          } finally {
            bitmap.close();
          }
        } catch (error) {
          patch(
            key,
            "error",
            error instanceof Error ? error.message : "Upload failed. Please retry.",
          );
        }
      }
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
      if (changed) router.refresh();
    }
  }

  const inputClass =
    "mt-1 w-full rounded-xl border border-sand bg-cream px-3.5 py-2 text-sm text-stone-900";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="block text-sm font-medium text-stone-700">Album *</label>
          <select
            value={albumId}
            onChange={(e) => setAlbumId(e.target.value)}
            className={inputClass}
            disabled={busy}
          >
            {albums.length === 0 ? (
              <option value="">Create an album first</option>
            ) : (
              albums.map((album) => (
                <option key={album.id} value={album.id}>
                  {album.label}
                </option>
              ))
            )}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">
            Caption for these photos (Telugu)
          </label>
          <input
            value={captionTe}
            onChange={(e) => setCaptionTe(e.target.value)}
            className={inputClass}
            placeholder="Optional — same caption for this batch"
            disabled={busy}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700">
            Caption (English)
          </label>
          <input
            value={captionEn}
            onChange={(e) => setCaptionEn(e.target.value)}
            className={inputClass}
            placeholder="Optional"
            disabled={busy}
          />
        </div>
      </div>

      <label
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sand bg-cream px-6 py-8 text-center transition hover:border-maroon/50 ${
          busy ? "pointer-events-none opacity-60" : ""
        }`}
      >
        <UploadCloud className="h-8 w-8 text-maroon" />
        <span className="text-sm font-semibold text-stone-800">
          {busy ? "Uploading… please wait" : "Choose photos to upload (select many at once)"}
        </span>
        <span className="text-xs text-stone-500">
          JPG / PNG / WebP. Each photo is fingerprint-checked for duplicates, converted to
          small/large WebP copies in your browser (GPS location removed), uploaded, and saved
          as a draft for review.
        </span>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          disabled={busy}
          onChange={(e) => void handleFiles(e.target.files)}
        />
      </label>

      {items.length > 0 ? (
        <ul className="divide-y divide-sand rounded-2xl border border-sand bg-white">
          {items.map((item) => (
            <li key={item.key} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              {item.status === "done" || item.status === "restored" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />
              ) : item.status === "error" || item.status === "exists" ? (
                <XCircle className="h-4 w-4 shrink-0 text-red-600" />
              ) : (
                <span className="h-4 w-4 shrink-0 animate-pulse rounded-full bg-gold" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-stone-800">{item.name}</span>
                <span className="block text-xs text-stone-500">
                  {item.sizeKb} KB · {STATUS_LABEL[item.status]}
                  {item.message ? ` — ${item.message}` : ""}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
