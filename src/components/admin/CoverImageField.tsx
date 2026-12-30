"use client";

import { useRef, useState } from "react";
import ImageCropper from "@/components/admin/ImageCropper";
import { showToast } from "@/lib/toast";
import { useDeleteConfirmation } from "@/components/admin/DeleteConfirmDialog";

type CoverImageFieldProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  /** Width divided by height of the crop frame. */
  aspect?: number;
};

type Pending = { image: HTMLImageElement; name: string; transparent: boolean };

/** Cover image picker: crop and upload a file from the computer, or paste an image URL. */
export default function CoverImageField({ value, onChange, label = "Cover image", aspect = 16 / 9 }: CoverImageFieldProps) {
  const { confirmDelete, deleteConfirmDialog } = useDeleteConfirmation();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);

  function clearInput() {
    if (inputRef.current) inputRef.current.value = "";
  }

  /** Opens the cropper. Animated GIFs go straight up, since cropping would flatten them. */
  function handlePick(file: File | undefined) {
    if (!file) return;
    if (file.type === "image/gif") {
      void handleFile(file);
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

  async function handleFile(file: File) {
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
      onChange(result.url);
      showToast("Image uploaded", "success");
    } catch {
      showToast("Upload failed.", "error");
    } finally {
      setUploading(false);
      clearInput();
    }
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
            void handleFile(new File([blob], name, { type: blob.type }));
          }}
          transparent={pending.transparent}
        />
      ) : null}
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex flex-col gap-3 rounded-lg border border-neutral-soft dark:border-slate-700 p-3">
        {value ? (
          <div className="relative mx-auto w-full max-w-xs overflow-hidden rounded-md bg-slate-100" style={{ aspectRatio: aspect }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="Cover preview" className="h-full w-full object-cover" src={value} />
          </div>
        ) : (
          <div className="mx-auto grid w-full max-w-xs place-items-center rounded-md bg-slate-50 dark:bg-slate-900/30 text-slate-400" style={{ aspectRatio: aspect }}>
            <span className="material-symbols-outlined text-4xl">image</span>
          </div>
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
            className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:brightness-110 disabled:opacity-60"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            type="button"
          >
            {uploading ? "Uploading..." : "Upload image"}
          </button>
          {value ? (
            <button
              className="h-10 px-4 rounded-lg border border-neutral-soft dark:border-slate-700 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={async () => {
                if (await confirmDelete({ title: "Remove this image?", itemName: label, detail: "The image will be cleared when you save." })) onChange("");
              }}
              type="button"
            >
              Remove
            </button>
          ) : null}
        </div>
        <input
          className="h-10 rounded-lg border border-neutral-soft dark:border-slate-700 bg-transparent px-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
          onChange={(event) => onChange(event.target.value)}
          placeholder="...or paste an image URL (https://...)"
          type="text"
          value={value}
        />
      </div>
      {deleteConfirmDialog}
    </div>
  );
}
