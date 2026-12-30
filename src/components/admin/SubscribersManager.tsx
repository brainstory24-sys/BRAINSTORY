"use client";

import { useMemo, useState } from "react";
import { showToast } from "@/lib/toast";
import { useDeleteConfirmation } from "@/components/admin/DeleteConfirmDialog";

export type SubscriberRow = {
  id: string;
  email: string;
  status: "pending" | "active" | "unsubscribed";
  created_at: string;
};

type SubscribersManagerProps = {
  initialRows: SubscriberRow[];
  emailReady: boolean;
};

const statusStyle: Record<SubscriberRow["status"], string> = {
  active: "bg-emerald-100 text-emerald-700",
  pending: "bg-amber-100 text-amber-700",
  unsubscribed: "bg-slate-200 text-slate-600",
};

const statusLabel: Record<SubscriberRow["status"], string> = {
  active: "Confirmed",
  pending: "Waiting for confirmation",
  unsubscribed: "Unsubscribed",
};

const inputClass =
  "h-12 w-full rounded-md border border-neutral-soft dark:border-slate-700 bg-transparent px-4 focus:outline-none focus:ring-2 focus:ring-accent/50";

export default function SubscribersManager({ initialRows, emailReady }: SubscribersManagerProps) {
  const { confirmDelete, deleteConfirmDialog } = useDeleteConfirmation();
  const [rows, setRows] = useState<SubscriberRow[]>(initialRows);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [link, setLink] = useState("");
  const [linkLabel, setLinkLabel] = useState("");
  const [sending, setSending] = useState(false);

  const counts = useMemo(
    () => ({
      active: rows.filter((row) => row.status === "active").length,
      pending: rows.filter((row) => row.status === "pending").length,
      unsubscribed: rows.filter((row) => row.status === "unsubscribed").length,
    }),
    [rows],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? rows.filter((row) => row.email.includes(q)) : rows;
  }, [rows, query]);

  async function request(url: string, method: string, body?: unknown) {
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const result = (await response.json()) as { success?: boolean; error?: string; sent?: number; failed?: number; total?: number };
      if (!response.ok || !result.success) {
        showToast(result.error ?? "Something went wrong.", "error");
        return null;
      }
      return result;
    } catch {
      showToast("Unexpected error. Please try again.", "error");
      return null;
    }
  }

  async function handleDelete(row: SubscriberRow) {
    if (!(await confirmDelete({ title: "Remove subscriber?", itemName: row.email, detail: "This address will be deleted from the subscriber list." }))) return;
    setBusyId(row.id);
    const result = await request(`/api/subscribers/${row.id}`, "DELETE");
    setBusyId(null);
    if (result) {
      setRows((prev) => prev.filter((item) => item.id !== row.id));
      showToast("Subscriber removed", "success");
    }
  }

  async function handleResend(row: SubscriberRow) {
    setBusyId(row.id);
    const result = await request(`/api/subscribers/${row.id}`, "PATCH", { action: "resend" });
    setBusyId(null);
    if (result) showToast("Confirmation email sent", "success");
  }

  async function handleSend(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (counts.active === 0) {
      showToast("There are no confirmed subscribers yet.", "error");
      return;
    }
    if (!window.confirm(`Send this email to ${counts.active} confirmed ${counts.active === 1 ? "subscriber" : "subscribers"}?`)) return;

    setSending(true);
    const result = await request("/api/subscribers/send", "POST", {
      subject,
      message,
      link,
      link_label: linkLabel,
    });
    setSending(false);

    if (result) {
      const failed = result.failed ?? 0;
      showToast(
        failed > 0 ? `Sent to ${result.sent}. ${failed} could not be sent. ${(result as { error?: string }).error ?? ""}`.trim() : `Sent to ${result.sent} ${result.sent === 1 ? "subscriber" : "subscribers"}.`,
        failed > 0 ? "error" : "success",
      );
      if (failed === 0) {
        setSubject("");
        setMessage("");
        setLink("");
        setLinkLabel("");
      }
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {!emailReady ? (
        <div className="rounded-lg border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900" role="status">
          <p className="font-bold">Email delivery is not set up yet.</p>
          <p className="mt-1">
            Sign-ups are saved, but no email can be sent (confirmations or updates) until you add{" "}
            <code className="rounded bg-amber-100 px-1">RESEND_API_KEY</code> and{" "}
            <code className="rounded bg-amber-100 px-1">EMAIL_FROM</code> to the server settings.
          </p>
        </div>
      ) : null}

      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Confirmed", value: counts.active },
          { label: "Waiting for confirmation", value: counts.pending },
          { label: "Unsubscribed", value: counts.unsubscribed },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-neutral-soft bg-white p-5 shadow-sm dark:border-slate-800">
            <p className="text-3xl font-black">{item.value}</p>
            <p className="mt-1 text-sm text-slate-500">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-5">
        <form
          className="flex flex-col gap-4 self-start rounded-xl border border-neutral-soft bg-white p-6 shadow-sm dark:border-slate-800 xl:col-span-2"
          onSubmit={handleSend}
        >
          <div>
            <h2 className="text-xl font-black">Send an update</h2>
            <p className="mt-1 text-sm text-slate-500">
              Goes to every confirmed subscriber. New articles are emailed automatically when they are published.
            </p>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Subject *</span>
            <input className={inputClass} maxLength={150} onChange={(event) => setSubject(event.target.value)} required value={subject} />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Message *</span>
            <textarea
              className="min-h-[180px] w-full rounded-md border border-neutral-soft bg-transparent px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent/50 dark:border-slate-700"
              maxLength={5000}
              onChange={(event) => setMessage(event.target.value)}
              required
              value={message}
            />
            <span className="text-xs text-slate-500">Separate paragraphs with a blank line.</span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Link (optional)</span>
              <input className={inputClass} onChange={(event) => setLink(event.target.value)} placeholder="https://..." value={link} />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Button text</span>
              <input className={inputClass} maxLength={60} onChange={(event) => setLinkLabel(event.target.value)} placeholder="Read more" value={linkLabel} />
            </label>
          </div>

          <button
            className="h-11 rounded-md bg-accent px-6 font-bold text-white transition-all hover:brightness-105 disabled:opacity-60"
            disabled={sending || !emailReady}
            type="submit"
          >
            {sending ? "Sending..." : "Send to subscribers"}
          </button>
        </form>

        <section className="rounded-xl border border-neutral-soft bg-white p-6 shadow-sm dark:border-slate-800 xl:col-span-3">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-black">All subscribers ({rows.length})</h2>
            {/* A file download, not a page, so a plain link is correct here. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              className="inline-flex h-10 items-center gap-2 rounded-md border border-neutral-soft px-4 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
              download
              href="/api/subscribers/export"
            >
              <span className="material-symbols-outlined text-[18px]">download</span>
              Export CSV
            </a>
          </div>

          <input
            className="mb-4 h-11 w-full rounded-md border border-neutral-soft bg-transparent px-4 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 dark:border-slate-700"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by email"
            type="search"
            value={query}
          />

          {rows.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">
              Nobody has subscribed yet. The sign-up form is on the Home and Articles pages.
            </p>
          ) : (
            <ul className="divide-y divide-neutral-soft dark:divide-slate-800">
              {visible.map((row) => (
                <li key={row.id} className="flex flex-wrap items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-all font-semibold">{row.email}</p>
                    <p className="text-xs text-slate-500">Joined {row.created_at.slice(0, 10)}</p>
                  </div>
                  <span className={`rounded-md px-2.5 py-1 text-xs font-bold ${statusStyle[row.status]}`}>
                    {statusLabel[row.status]}
                  </span>
                  <div className="flex items-center gap-2">
                    {row.status === "pending" && emailReady ? (
                      <button
                        className="rounded-md border border-neutral-soft px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:hover:bg-slate-800"
                        disabled={busyId === row.id}
                        onClick={() => handleResend(row)}
                        type="button"
                      >
                        Resend confirmation
                      </button>
                    ) : null}
                    <button
                      className="rounded-md border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                      disabled={busyId === row.id}
                      onClick={() => handleDelete(row)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      {deleteConfirmDialog}
    </div>
  );
}
