"use client";

import Link from "next/link";
import { useState } from "react";
import { pick, type Lang } from "@/lib/i18n-shared";

type Status = "idle" | "sending" | "done" | "error";

export default function SubscribeForm({ lang = "en" }: { lang?: Lang }) {
  const tr = (en: string, so: string) => pick(lang, en, so);
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, left empty by real visitors
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const result = (await response.json()) as { success?: boolean; message?: string; error?: string };
      if (!response.ok || !result.success) {
        setStatus("error");
        setMessage(result.error ?? tr("Something went wrong. Please try again.", "Wax qalad ah ayaa dhacay. Fadlan isku day mar kale."));
        return;
      }
      setStatus("done");
      setMessage(result.message ?? tr("Thank you.", "Mahadsanid."));
      setEmail("");
    } catch {
      setStatus("error");
      setMessage(tr("Something went wrong. Please try again.", "Wax qalad ah ayaa dhacay. Fadlan isku day mar kale."));
    }
  }

  return (
    <form className="w-full" noValidate onSubmit={handleSubmit}>
      <label className="sr-only" htmlFor="subscribe-email">
        {tr("Email address", "Cinwaanka email-ka")}
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          autoComplete="email"
          className="h-12 w-full rounded-md border border-slate-300 bg-white px-4 text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/40 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
          disabled={status === "sending"}
          id="subscribe-email"
          inputMode="email"
          maxLength={254}
          onChange={(event) => setEmail(event.target.value)}
          placeholder={tr("Your email address", "Cinwaanka email-kaaga")}
          required
          suppressHydrationWarning
          type="email"
          value={email}
        />
        {/* Hidden from people; bots tend to fill every field. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input autoComplete="off" onChange={(event) => setWebsite(event.target.value)} tabIndex={-1} value={website} />
          </label>
        </div>
        <button
          className="h-12 shrink-0 rounded-md bg-accent px-7 font-bold text-white transition-all hover:brightness-105 disabled:opacity-70"
          disabled={status === "sending"}
          type="submit"
        >
          {status === "sending" ? tr("Sending...", "Waa la dirayaa...") : tr("Subscribe", "Iska qor")}
        </button>
      </div>

      {message ? (
        <p
          className={`mt-3 text-sm font-semibold ${status === "error" ? "text-rose-700" : "text-accent"}`}
          role={status === "error" ? "alert" : "status"}
        >
          {message}
        </p>
      ) : null}

      <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
        {tr(
          "We will email you when we publish new articles and updates. You can unsubscribe at any time. Read our",
          "Waxaan kuu soo diri doonaa email marka aan daabacno maqaallo iyo war cusub. Waad iska joojin kartaa mar kasta. Akhri",
        )}{" "}
        <Link className="underline" href="/privacy">
          {tr("Privacy Policy", "Siyaasadda Asturnaanta")}
        </Link>
        .
      </p>
    </form>
  );
}
