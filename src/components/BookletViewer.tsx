"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { PageFlip } from "page-flip";

type BookletLabels = {
  loading: string;
  failed: string;
  first: string;
  previous: string;
  next: string;
  last: string;
  goTo: string;
  fullscreen: string;
  exitFullscreen: string;
  zoomIn: string;
  zoomOut: string;
  cover: string;
  /** "Page {a} of {n}" */
  pageOf: string;
  /** "Pages {a} and {b} of {n}" */
  pagesOf: string;
  /** "Page {n}" */
  pageAlt: string;
};

type BookletViewerProps = {
  pages: string[];
  sections: { page: number; label: string }[];
  labels: BookletLabels;
};

/** Page ratio of the scans (559 x 794). A spread is two pages wide. */
const SPREAD_RATIO = (559 * 2) / 794;

/** Zoom steps. At 2x each page is shown at about the size of the scan. */
const ZOOMS = [1, 1.25, 1.5, 2];

const BUTTON =
  "inline-flex h-11 w-11 items-center justify-center rounded-md border border-white/25 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent";

function fill(template: string, values: Record<string, number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
}

export default function BookletViewer({ pages, sections, labels }: BookletViewerProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<PageFlip | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [loaded, setLoaded] = useState(0);
  const [current, setCurrent] = useState(0);
  const [portrait, setPortrait] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const zoom = ZOOMS[zoomIndex];
  const canFullscreen = useSyncExternalStore(
    () => () => {},
    () => Boolean(document.fullscreenEnabled),
    () => false,
  );

  const total = pages.length;
  const pageAlt = labels.pageAlt;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;
    let flip: PageFlip | null = null;
    const mount = document.createElement("div");
    host.appendChild(mount);

    async function start() {
      let done = 0;
      await Promise.all(
        pages.map(
          (src) =>
            new Promise<void>((resolve) => {
              const image = new Image();
              const finish = () => {
                done += 1;
                if (!cancelled) setLoaded(done);
                resolve();
              };
              image.onload = finish;
              image.onerror = finish;
              image.src = src;
            }),
        ),
      );
      if (cancelled) return;

      try {
        const { PageFlip: PageFlipClass } = await import("page-flip");
        if (cancelled) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        flip = new PageFlipClass(mount, {
          width: 559,
          height: 794,
          size: "stretch",
          minWidth: 260,
          maxWidth: 1118,
          minHeight: 370,
          maxHeight: 1588,
          showCover: true,
          usePortrait: true,
          drawShadow: true,
          maxShadowOpacity: 0.5,
          flippingTime: reduceMotion ? 250 : 800,
          mobileScrollSupport: true,
        });

        const elements = pages.map((src, index) => {
          const page = document.createElement("div");
          page.style.background = "#fff";
          page.style.overflow = "hidden";
          if (index === 0 || index === pages.length - 1) page.dataset.density = "hard";
          const image = document.createElement("img");
          image.src = src;
          image.alt = fill(pageAlt, { n: index + 1 });
          image.draggable = false;
          image.style.cssText =
            "display:block;width:100%;height:100%;object-fit:cover;pointer-events:none;user-select:none";
          page.appendChild(image);
          mount.appendChild(page);
          return page;
        });

        flip.loadFromHTML(elements);
        const sync = () => {
          if (!flip) return;
          setCurrent(flip.getCurrentPageIndex());
          setPortrait(flip.getOrientation() === "portrait");
        };
        flip.on("flip", sync);
        flip.on("changeOrientation", sync);
        flipRef.current = flip;
        sync();
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    }

    void start();

    return () => {
      cancelled = true;
      flipRef.current = null;
      flip?.destroy();
      mount.remove();
    };
  }, [pages, pageAlt]);

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement === shellRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // The book sizes itself from its container, so nudge it once the container size has changed.
  useEffect(() => {
    const frame = requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
    return () => cancelAnimationFrame(frame);
  }, [fullscreen, zoomIndex]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (target && ["SELECT", "INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (event.key === "ArrowRight") flipRef.current?.flipNext();
      if (event.key === "ArrowLeft") flipRef.current?.flipPrev();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const ready = status === "ready";
  const atStart = current === 0;
  const atEnd = current >= total - 1;

  let counter = labels.cover;
  if (current > 0) {
    if (portrait || current === total - 1) {
      counter = fill(labels.pageOf, { a: current + 1, n: total });
    } else {
      const left = current % 2 === 1 ? current : current - 1;
      counter = fill(labels.pagesOf, { a: left + 1, b: Math.min(left + 2, total), n: total });
    }
  }

  let activeSection = sections[0]?.page ?? 0;
  if (current > 0) {
    const reach = current + (portrait ? 0 : 1);
    for (const section of sections) if (section.page <= reach) activeSection = section.page;
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void shellRef.current?.requestFullscreen();
  }

  const fitWidth = fullscreen
    ? `min(100%, max(22rem, calc((100svh - 7rem) * ${SPREAD_RATIO.toFixed(4)})))`
    : `min(100%, 1120px, max(22rem, calc((100svh - 12rem) * ${SPREAD_RATIO.toFixed(4)})))`;
  const bookWidth = zoom === 1 ? fitWidth : `calc(${fitWidth} * ${zoom})`;
  const zoomedHeight = fullscreen ? "calc(100svh - 7rem)" : "calc(100svh - 12rem)";

  return (
    <div
      ref={shellRef}
      className={`flex flex-col overflow-hidden bg-primary text-white ${
        fullscreen ? "h-svh justify-center" : "rounded-lg"
      }`}
    >
      <div className="px-3 pb-4 pt-6 sm:px-6 sm:pt-8">
        {status === "loading" ? (
          <div className="mx-auto flex min-h-[320px] max-w-sm flex-col items-center justify-center gap-4 text-center">
            <p className="text-sm font-semibold" role="status">
              {fill(labels.loading, { done: loaded, n: total })}
            </p>
            <div className="h-1 w-full overflow-hidden rounded-sm bg-white/15">
              <div
                className="h-full bg-white transition-[width] duration-200"
                style={{ width: `${Math.round((loaded / total) * 100)}%` }}
              />
            </div>
          </div>
        ) : null}
        {status === "failed" ? (
          <p className="mx-auto max-w-md py-16 text-center text-sm leading-relaxed">{labels.failed}</p>
        ) : null}
        <div className="overflow-auto" style={zoom > 1 ? { maxHeight: zoomedHeight } : undefined}>
          <div ref={hostRef} className="mx-auto" style={{ width: bookWidth }} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            aria-label={labels.first}
            className={BUTTON}
            disabled={!ready || atStart}
            onClick={() => flipRef.current?.flip(0)}
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined">first_page</span>
          </button>
          <button
            aria-label={labels.previous}
            className={BUTTON}
            disabled={!ready || atStart}
            onClick={() => flipRef.current?.flipPrev()}
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined">chevron_left</span>
          </button>
          <span aria-live="polite" className="min-w-[8.5rem] px-2 text-center text-sm font-semibold tabular-nums">
            {counter}
          </span>
          <button
            aria-label={labels.next}
            className={BUTTON}
            disabled={!ready || atEnd}
            onClick={() => flipRef.current?.flipNext()}
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined">chevron_right</span>
          </button>
          <button
            aria-label={labels.last}
            className={BUTTON}
            disabled={!ready || atEnd}
            onClick={() => flipRef.current?.flip(total - 1)}
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined">last_page</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="booklet-section">
            {labels.goTo}
          </label>
          <select
            className="h-11 max-w-[15rem] rounded-md border border-white/25 bg-primary px-3 text-sm font-medium text-white [color-scheme:dark] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:opacity-35 sm:max-w-xs"
            disabled={!ready}
            id="booklet-section"
            onChange={(event) => flipRef.current?.flip(Number(event.target.value))}
            value={activeSection}
          >
            {sections.map((section) => (
              <option key={section.page} value={section.page}>
                {section.label}
              </option>
            ))}
          </select>
          <button
            aria-label={labels.zoomOut}
            className={BUTTON}
            disabled={!ready || zoomIndex === 0}
            onClick={() => setZoomIndex((value) => Math.max(0, value - 1))}
            title={labels.zoomOut}
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined">zoom_out</span>
          </button>
          <span className="w-12 text-center text-sm font-semibold tabular-nums">{Math.round(zoom * 100)}%</span>
          <button
            aria-label={labels.zoomIn}
            className={BUTTON}
            disabled={!ready || zoomIndex === ZOOMS.length - 1}
            onClick={() => setZoomIndex((value) => Math.min(ZOOMS.length - 1, value + 1))}
            title={labels.zoomIn}
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined">zoom_in</span>
          </button>
          {canFullscreen ? (
            <button
              aria-label={fullscreen ? labels.exitFullscreen : labels.fullscreen}
              className={BUTTON}
              onClick={toggleFullscreen}
              title={fullscreen ? labels.exitFullscreen : labels.fullscreen}
              type="button"
            >
              <span aria-hidden="true" className="material-symbols-outlined">
                {fullscreen ? "fullscreen_exit" : "fullscreen"}
              </span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
