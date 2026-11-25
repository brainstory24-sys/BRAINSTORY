"use client";

import { useEffect, useRef, useState } from "react";

type ImageCropperProps = {
  image: HTMLImageElement;
  /** Width divided by height of the saved picture. */
  aspect: number;
  /** Keep transparency (PNG/WebP) instead of flattening onto white. */
  transparent: boolean;
  onCancel: () => void;
  onDone: (blob: Blob) => void;
};

const MIN_ZOOM = 0.4;
const MAX_ZOOM = 4;
const EXPORT_LONG_SIDE = 1600;
const FRAME_LONG_SIDE = 380;

/** Draws the image into a canvas at any size. `zoom` 1 fills the frame; offsets are fractions of the frame. */
function render(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  zoom: number,
  offsetX: number,
  offsetY: number,
  transparent: boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  if (!transparent) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
  }
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight) * zoom;
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, width / 2 + offsetX * width - w / 2, height / 2 + offsetY * height - h / 2, w, h);
}

/** Pick which part of the picture to keep: drag to move, slider or buttons to zoom in and out. */
export default function ImageCropper({ image, aspect, transparent, onCancel, onDone }: ImageCropperProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const frameW = Math.round(aspect >= 1 ? FRAME_LONG_SIDE : FRAME_LONG_SIDE * aspect);
  const frameH = Math.round(aspect >= 1 ? FRAME_LONG_SIDE / aspect : FRAME_LONG_SIDE);

  useEffect(() => {
    if (canvasRef.current) render(canvasRef.current, image, zoom, offset.x, offset.y, transparent);
  }, [image, zoom, offset, transparent]);

  function clampZoom(value: number) {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, value));
  }

  function handleSave() {
    const outW = Math.round(aspect >= 1 ? EXPORT_LONG_SIDE : EXPORT_LONG_SIDE * aspect);
    const outH = Math.round(outW / aspect);
    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    render(canvas, image, zoom, offset.x, offset.y, transparent);
    canvas.toBlob(
      (blob) => {
        if (blob) onDone(blob);
      },
      transparent ? "image/png" : "image/jpeg",
      0.92,
    );
  }

  return (
    <div
      aria-modal="true"
      className="fixed inset-0 z-[100] grid place-items-center bg-black/60 p-4"
      role="dialog"
    >
      <div className="flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl dark:bg-slate-900">
        <h3 className="text-lg font-black">Crop image</h3>

        <div
          className="mx-auto touch-none select-none overflow-hidden rounded-lg border border-neutral-soft bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#fff_0%_50%)] [background-size:16px_16px] dark:border-slate-700"
          style={{ width: frameW, height: frameH, maxWidth: "100%" }}
        >
          <canvas
            ref={canvasRef}
            className="h-full w-full cursor-grab active:cursor-grabbing"
            height={frameH * 2}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { x: event.clientX, y: event.clientY, ox: offset.x, oy: offset.y };
            }}
            onPointerMove={(event) => {
              if (!drag.current) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const x = drag.current.ox + (event.clientX - drag.current.x) / rect.width;
              const y = drag.current.oy + (event.clientY - drag.current.y) / rect.height;
              setOffset({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            width={frameW * 2}
          />
        </div>

        <p className="text-center text-xs text-slate-500">Drag the picture to move it. Use zoom to fit it in.</p>

        <div className="flex items-center gap-3">
          <button
            aria-label="Zoom out"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-neutral-soft hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={() => setZoom((value) => clampZoom(value - 0.1))}
            type="button"
          >
            <span className="material-symbols-outlined">zoom_out</span>
          </button>
          <input
            aria-label="Zoom"
            className="w-full accent-[var(--color-accent,#0f766e)]"
            max={MAX_ZOOM}
            min={MIN_ZOOM}
            onChange={(event) => setZoom(Number(event.target.value))}
            step={0.01}
            type="range"
            value={zoom}
          />
          <button
            aria-label="Zoom in"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-neutral-soft hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={() => setZoom((value) => clampZoom(value + 0.1))}
            type="button"
          >
            <span className="material-symbols-outlined">zoom_in</span>
          </button>
        </div>

        <div className="flex justify-end gap-3">
          <button
            className="h-10 rounded-lg border border-neutral-soft px-5 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
          <button
            className="h-10 rounded-lg bg-accent px-5 text-sm font-bold text-white hover:brightness-105"
            onClick={handleSave}
            type="button"
          >
            Crop and upload
          </button>
        </div>
      </div>
    </div>
  );
}
