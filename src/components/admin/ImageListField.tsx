"use client";

import { useRef, useState } from "react";
import ImageCropper from "@/components/admin/ImageCropper";
import { showToast } from "@/lib/toast";
import { useDeleteConfirmation } from "@/components/admin/DeleteConfirmDialog";

type ImageListFieldProps = {
  label: string;
  help?: string;
  /** One image address per line. */
  value: string;
  onChange: (value: string) => void;
  /** Width divided by height of the crop frame. */
  aspect?: number;
};

type Pending = { image: HTMLImageElement; name: string; transparent: boolean };

const toList = (value: string) =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** A reorderable list of photos: upload new ones (with cropping), remove, or move them up and down. */
export default function ImageListField({ label, help, value, onChange, aspect = 16 / 9 }: ImageListFieldProps) {
  const { confirmDelete, deleteConfirmDialog } = useDeleteConfirmation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [link, setLink] = useState("");

  const images = toList(value);
  const commit = (next: string[]) => onChange(next.join("\n"));

  function clearInput() {
    if (inputRef.current) inputRef.current.value = "";
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    const next = [...images];
    [next[index], next[target]] = [next[target], next[index]];
    commit(next);
  }

  function handlePick(file: File | undefined) {
    if (!file) return;
    if (file.type === "image/gif") {
      void upload(file);
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      setPending({ image, name: file.name, transparent: file.type !== "image/jpeg" });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      showToast("Could not read this image.", "error");
      clearInput();
    };
    image.src = url;
  }

  async function upload(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/upload", { method: "POST", body });
      const result = (await response.json()) as { success?: boolean; url?: string; error?: string };
      if (!response.ok || !result.success || !result.url) {
        showToast(result.error ?? "Upload failed.", "error");
        return;
      }
      commit([...images, result.url]);
      showToast("Image added. Press Save to publish it.", "success");
    } catch {
      showToast("Upload failed.", "error");
    } finally {
      setUploading(false);
      clearInput();
    }
  }

  function addLink() {
    const address = link.trim();
    if (!/^https?:\/\/\S+$/i.test(address)) {
      showToast("Enter an image address starting with https://", "error");
      return;
    }
    commit([...images, address]);
    setLink("");
  }

  return (
    <div className="flex flex-col gap-2">
      {pending ? (
        <ImageCropper
          aspect={aspect}
          image={pending.image}
          onCancel={() => {
            setPending(null);
            clearInput();
          }}
          onDone={(blob) => {
            const name = pending.name.replace(/\.[^.]+$/, "") + (blob.type === "image/png" ? ".png" : ".jpg");
            setPending(null);
            void upload(new File([blob], name, { type: blob.type }));
          }}
          transparent={pending.transparent}
        />
      ) : null}

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-semibold">{label}</span>
        <span className="text-xs text-slate-500">
          {images.length} {images.length === 1 ? "photo" : "photos"}
        </span>
      </div>
      {help ? <p className="text-xs text-slate-500">{help}</p> : null}

      <div className="flex flex-col gap-3 rounded-lg border border-neutral-soft p-3 dark:border-slate-700">
        {images.length === 0 ? (
          <p className="rounded-md bg-slate-50 px-4 py-6 text-center text-sm text-slate-500 dark:bg-slate-900/30">
            No photos yet. Add at least one.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {images.map((src, index) => (
              <li
                key={`${src}-${index}`}
                className="overflow-hidden rounded-lg border border-neutral-soft dark:border-slate-700"
              >
                <div className="relative bg-slate-100" style={{ aspectRatio: aspect }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img alt="" className="h-full w-full object-cover" src={src} />
                  <span className="absolute left-2 top-2 rounded-md bg-primary/80 px-2 py-0.5 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-1 p-2">
                  <div className="flex gap-1">
                    <button
                      aria-label="Move earlier"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-soft hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:hover:bg-slate-800"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    </button>
                    <button
                      aria-label="Move later"
                      className="grid h-8 w-8 place-items-center rounded-lg border border-neutral-soft hover:bg-slate-100 disabled:opacity-30 dark:border-slate-700 dark:hover:bg-slate-800"
                      disabled={index === images.length - 1}
                      onClick={() => move(index, 1)}
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </button>
                  </div>
                  <button
                    className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                    onClick={async () => {
                      if (await confirmDelete({ title: "Remove this photo?", itemName: src, detail: "The photo will be removed from this list when you save." })) {
                        commit(images.filter((_, i) => i !== index));
                      }
                    }}
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(event) => handlePick(event.target.files?.[0])}
            type="file"
          />
          <button
            className="h-10 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            {uploading ? "Uploading..." : "Upload photo"}
          </button>
        </div>

        <div className="flex gap-2">
          <input
            className="h-10 min-w-0 flex-1 rounded-lg border border-neutral-soft bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 dark:border-slate-700"
            onChange={(event) => setLink(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addLink();
              }
            }}
            placeholder="...or paste a photo address (https://...)"
            type="text"
            value={link}
          />
          <button
            className="h-10 rounded-lg border border-neutral-soft px-4 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={addLink}
            type="button"
          >
            Add
          </button>
        </div>
      </div>
      {deleteConfirmDialog}
    </div>
  );
}
