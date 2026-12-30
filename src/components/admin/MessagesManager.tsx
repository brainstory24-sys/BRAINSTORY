"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { showToast } from "@/lib/toast";
import { useDeleteConfirmation } from "@/components/admin/DeleteConfirmDialog";

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: "new" | "read" | "replied";
  created_at: string;
  replies: { body: string; sent_at: string; by: string }[];
};

type MessagesManagerProps = {
  initial: MessageRow[];
  emailReady: boolean;
};

type Filter = "all" | "new";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Mogadishu",
});
const formatDate = (value: string) => dateFormat.format(new Date(value));

const statusStyle: Record<MessageRow["status"], string> = {
  new: "bg-rose-100 text-rose-700",
  read: "bg-slate-100 text-slate-600",
  replied: "bg-emerald-100 text-emerald-700",
};
const statusLabel: Record<MessageRow["status"], string> = { new: "New", read: "Read", replied: "Replied" };

async function call(url: string, method: string, body?: unknown) {
  try {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = (await response.json()) as { success?: boolean; error?: string; sent_at?: string; by?: string };
    if (!response.ok || !result.success) {
      showToast(result.error ?? "Something went wrong.", "error");
      return null;
    }
    return result;
  } catch {
    showToast("Unexpected error.", "error");
    return null;
  }
}

export default function MessagesManager({ initial, emailReady }: MessagesManagerProps) {
  const { confirmDelete, deleteConfirmDialog } = useDeleteConfirmation();
  const router = useRouter();
  const [messages, setMessages] = useState<MessageRow[]>(initial);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  const unread = messages.filter((item) => item.status === "new").length;
  const visible = filter === "new" ? messages.filter((item) => item.status === "new") : messages;
  const selected = messages.find((item) => item.id === selectedId) ?? null;

  function patch(id: string, change: Partial<MessageRow>) {
    setMessages((prev) => prev.map((item) => (item.id === id ? { ...item, ...change } : item)));
  }

  async function open(item: MessageRow) {
    setSelectedId(item.id);
    setReply("");
    if (item.status === "new") {
      patch(item.id, { status: "read" });
      if (await call(`/api/messages/${item.id}`, "PATCH", { read: true })) router.refresh();
    }
  }

  async function markUnread(item: MessageRow) {
    if (await call(`/api/messages/${item.id}`, "PATCH", { read: false })) {
      patch(item.id, { status: "new" });
      setSelectedId(null);
      router.refresh();
    }
  }

  async function remove(item: MessageRow) {
    if (!(await confirmDelete({ itemName: `message from ${item.name}`, detail: "The message and its replies will be permanently removed." }))) return;
    if (await call(`/api/messages/${item.id}`, "DELETE")) {
      setMessages((prev) => prev.filter((m) => m.id !== item.id));
      setSelectedId(null);
      showToast("Message deleted", "success");
      router.refresh();
    }
  }

  async function sendReply(item: MessageRow) {
    const body = reply.trim();
    if (body.length < 2) {
      showToast("Write your reply first.", "error");
      return;
    }
    setBusy(true);
    const result = await call(`/api/messages/${item.id}/reply`, "POST", { message: body });
    setBusy(false);
    if (result) {
      patch(item.id, {
        status: "replied",
        replies: [...item.replies, { body, sent_at: result.sent_at ?? new Date().toISOString(), by: result.by ?? "You" }],
      });
      setReply("");
      showToast(`Reply sent to ${item.email}`, "success");
      router.refresh();
    }
  }

  const tabClass = (active: boolean) =>
    `rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
      active ? "bg-primary text-white" : "text-slate-600 hover:bg-slate-100"
    }`;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* List */}
      <section
        className={`flex flex-col overflow-hidden rounded-2xl border border-neutral-soft bg-white shadow-sm lg:col-span-2 ${
          selected ? "hidden lg:flex" : ""
        }`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-neutral-soft p-4">
          <div className="flex gap-1">
            <button className={tabClass(filter === "all")} onClick={() => setFilter("all")} type="button">
              All ({messages.length})
            </button>
            <button className={tabClass(filter === "new")} onClick={() => setFilter("new")} type="button">
              Unread ({unread})
            </button>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent">
              <span className="material-symbols-outlined text-[32px]">mail</span>
            </div>
            <p className="font-extrabold">{filter === "new" ? "No unread messages" : "No messages yet"}</p>
            <p className="max-w-xs text-sm text-slate-500">
              Messages sent from the Contact page appear here, and you also receive them by email.
            </p>
          </div>
        ) : (
          <ul className="max-h-[70vh] divide-y divide-neutral-soft overflow-y-auto">
            {visible.map((item) => {
              const isNew = item.status === "new";
              return (
                <li key={item.id}>
                  <button
                    className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-slate-50 ${
                      item.id === selectedId ? "bg-accent/5" : ""
                    }`}
                    onClick={() => open(item)}
                    type="button"
                  >
                    <span
                      className={`mt-2 h-2.5 w-2.5 shrink-0 rounded-full ${isNew ? "bg-rose-500" : "bg-transparent"}`}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={`truncate text-sm ${isNew ? "font-extrabold" : "font-semibold"}`}>
                          {item.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-slate-400">{formatDate(item.created_at)}</span>
                      </span>
                      <span className={`mt-0.5 block truncate text-sm ${isNew ? "font-bold" : ""}`}>{item.subject}</span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500">{item.message}</span>
                    </span>
                    {item.status === "replied" ? (
                      <span className="material-symbols-outlined mt-1 text-[18px] text-emerald-600" title="Replied">
                        reply
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Detail */}
      <section className={`lg:col-span-3 ${selected ? "" : "hidden lg:block"}`}>
        {selected ? (
          <article className="flex flex-col gap-6 rounded-2xl border border-neutral-soft bg-white p-6 shadow-sm md:p-8">
            <button
              className="inline-flex items-center gap-1 self-start text-sm font-semibold text-accent lg:hidden"
              onClick={() => setSelectedId(null)}
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              Back to messages
            </button>

            <header className="flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-2xl font-black leading-snug">{selected.subject}</h2>
                <span className={`rounded-md px-2.5 py-1 text-xs font-bold ${statusStyle[selected.status]}`}>
                  {statusLabel[selected.status]}
                </span>
              </div>

              <dl className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Name</dt>
                  <dd className="mt-0.5 font-bold">{selected.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Email</dt>
                  <dd className="mt-0.5 break-all font-bold">
                    <a className="text-accent hover:underline" href={`mailto:${selected.email}`}>
                      {selected.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Received</dt>
                  <dd className="mt-0.5 font-semibold">{formatDate(selected.created_at)}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-slate-400">Replies sent</dt>
                  <dd className="mt-0.5 font-semibold">{selected.replies.length}</dd>
                </div>
              </dl>
            </header>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Message</h3>
              <p className="mt-2 whitespace-pre-wrap break-words leading-relaxed">{selected.message}</p>
            </div>

            {selected.replies.length > 0 ? (
              <div className="flex flex-col gap-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">Your replies</h3>
                {selected.replies.map((item, index) => (
                  <div key={index} className="rounded-xl border-l-4 border-accent bg-accent/5 p-4">
                    <p className="text-xs text-slate-500">
                      {item.by} · {formatDate(item.sent_at)}
                    </p>
                    <p className="mt-1.5 whitespace-pre-wrap break-words text-sm leading-relaxed">{item.body}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <div className="flex flex-col gap-3 border-t border-neutral-soft pt-6">
              <h3 className="text-sm font-extrabold">Reply by email</h3>
              {!emailReady ? (
                <p className="rounded-lg border border-amber-300/50 bg-amber-100/60 px-4 py-3 text-sm text-amber-800">
                  Email delivery is not set up yet, so replies cannot be sent from here. Add RESEND_API_KEY and
                  EMAIL_FROM to the server settings.
                </p>
              ) : null}
              <textarea
                className="min-h-[140px] rounded-lg border border-neutral-soft bg-transparent px-4 py-3 focus:outline-none focus:ring-2 focus:ring-accent/50"
                disabled={!emailReady}
                onChange={(event) => setReply(event.target.value)}
                placeholder={`Write your answer to ${selected.name}...`}
                value={reply}
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-6 font-bold text-white transition-all hover:brightness-105 disabled:opacity-60"
                  disabled={busy || !emailReady}
                  onClick={() => sendReply(selected)}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">send</span>
                  {busy ? "Sending..." : `Send to ${selected.email}`}
                </button>
                <button
                  className="h-11 rounded-lg border border-neutral-soft px-4 text-sm font-semibold hover:bg-slate-100"
                  onClick={() => markUnread(selected)}
                  type="button"
                >
                  Mark as unread
                </button>
                <button
                  className="h-11 rounded-lg border border-rose-200 px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                  onClick={() => remove(selected)}
                  type="button"
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ) : (
          <div className="grid h-full min-h-[320px] place-items-center rounded-2xl border border-dashed border-neutral-soft bg-white p-10 text-center text-slate-500">
            <div className="flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-[40px] text-slate-300">drafts</span>
              <p className="text-sm">Select a message to read it and reply.</p>
            </div>
          </div>
        )}
      </section>
      {deleteConfirmDialog}
    </div>
  );
}
