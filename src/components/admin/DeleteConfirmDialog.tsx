"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type DeleteRequest = {
  title?: string;
  itemName: string;
  detail?: string;
};

/** Shared, accessible confirmation dialog for destructive actions. */
export function useDeleteConfirmation() {
  const [request, setRequest] = useState<DeleteRequest | null>(null);
  const resolveRef = useRef<((confirmed: boolean) => void) | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const confirmDelete = useCallback((next: DeleteRequest) => new Promise<boolean>((resolve) => {
    resolveRef.current = resolve;
    setRequest(next);
  }), []);

  const finish = useCallback((confirmed: boolean) => {
    resolveRef.current?.(confirmed);
    resolveRef.current = null;
    setRequest(null);
  }, []);

  useEffect(() => {
    if (!request) return;
    cancelRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") finish(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [request, finish]);

  const dialog = request && typeof document !== "undefined" ? createPortal((
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-[3px]"
      onMouseDown={(event) => { if (event.target === event.currentTarget) finish(false); }}
    >
      <section
        aria-describedby="delete-dialog-description"
        aria-labelledby="delete-dialog-title"
        aria-modal="true"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-white/70 bg-white shadow-2xl shadow-slate-950/30 dark:border-slate-700 dark:bg-slate-900"
        role="alertdialog"
      >
        <div className="p-6 sm:p-7">
          <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-rose-100 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-900">
            <span aria-hidden="true" className="material-symbols-outlined text-[25px]">delete_forever</span>
          </div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-rose-600 dark:text-rose-300">Please confirm</p>
          <h2 className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-white" id="delete-dialog-title">
            {request.title ?? "Delete this item?"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-300" id="delete-dialog-description">
            You are about to permanently delete <strong className="break-words text-slate-900 dark:text-white">{request.itemName}</strong>. {request.detail ?? "This action cannot be undone."}
          </p>
        </div>
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/80 p-5 dark:border-slate-800 dark:bg-slate-950/40 sm:flex-row sm:justify-end sm:px-7">
          <button
            className="h-11 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            onClick={() => finish(false)}
            ref={cancelRef}
            type="button"
          >
            Cancel
          </button>
          <button
            autoFocus
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            onClick={() => finish(true)}
            type="button"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">delete</span>
            Delete permanently
          </button>
        </div>
      </section>
    </div>
  ), document.body) : null;

  return { confirmDelete, deleteConfirmDialog: dialog };
}
