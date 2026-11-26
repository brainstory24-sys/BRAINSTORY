"use client";

import { useState } from "react";
import { pick, type Lang } from "@/lib/i18n-shared";

type Fields = { name: string; email: string; subject: string; message: string };
type Errors = Partial<Record<keyof Fields, string>>;

const inputClass =
  "w-full px-4 py-3 rounded-xl border focus:ring-2 focus:ring-accent focus:border-accent transition-all outline-none bg-[#eef3f1] dark:bg-slate-900 dark:text-white";

function validate(values: Fields, tr: (en: string, so: string) => string): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = tr("Please enter your name.", "Fadlan geli magacaaga.");
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = tr("Enter a valid email address.", "Geli cinwaan email oo sax ah.");
  if (values.subject.trim().length < 3) errors.subject = tr("Please add a short subject.", "Fadlan ku dar mowduuc gaaban.");
  if (values.message.trim().length < 10) errors.message = tr("Your message should be at least 10 characters.", "Fariintaadu ha ahaato ugu yaraan 10 xaraf.");
  return errors;
}

export default function ContactForm({ email: CONTACT_EMAIL, lang = "en" }: { email: string; lang?: Lang }) {
  const tr = (en: string, so: string) => pick(lang, en, so);
  const [values, setValues] = useState<Fields>({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [website, setWebsite] = useState(""); // honeypot, left empty by real visitors
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [serverError, setServerError] = useState("");

  function update(field: keyof Fields, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const found = validate(values, tr);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus("sending");
    setServerError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website }),
      });
      const result = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !result.success) {
        setStatus("error");
        setServerError(result.error ?? "");
        return;
      }
      setStatus("sent");
      setValues({ name: "", email: "", subject: "", message: "" });
    } catch {
      setStatus("error");
    }
  }

  const field = (name: keyof Fields) =>
    `${inputClass} ${
      errors[name] ? "border-rose-400 dark:border-rose-500" : "border-transparent dark:border-slate-700"
    }`;

  return (
    <form className="space-y-6" noValidate onSubmit={handleSubmit}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-sm font-bold text-primary/70 dark:text-slate-400" htmlFor="c-name">
            {tr("Full Name", "Magaca oo buuxa")}
          </label>
          <input
            className={field("name")}
            id="c-name"
            onChange={(e) => update("name", e.target.value)}
            placeholder={tr("Your name", "Magacaaga")}
            type="text"
            value={values.name}
          />
          {errors.name ? <p className="text-xs text-rose-500">{errors.name}</p> : null}
        </div>
        <div className="space-y-2">
          <label className="text-sm font-bold text-primary/70 dark:text-slate-400" htmlFor="c-email">
            {tr("Email Address", "Cinwaanka Email-ka")}
          </label>
          <input
            className={field("email")}
            id="c-email"
            onChange={(e) => update("email", e.target.value)}
            placeholder="email@example.com"
            type="email"
            value={values.email}
          />
          {errors.email ? <p className="text-xs text-rose-500">{errors.email}</p> : null}
        </div>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold text-primary/70 dark:text-slate-400" htmlFor="c-subject">
          {tr("Subject", "Mowduuca")}
        </label>
        <input
          className={field("subject")}
          id="c-subject"
          onChange={(e) => update("subject", e.target.value)}
          placeholder={tr("How can we help?", "Sidee ku caawin karnaa?")}
          type="text"
          value={values.subject}
        />
        {errors.subject ? <p className="text-xs text-rose-500">{errors.subject}</p> : null}
      </div>
      <div className="space-y-2">
        <label className="text-sm font-bold text-primary/70 dark:text-slate-400" htmlFor="c-message">
          {tr("Your Message", "Fariintaada")}
        </label>
        <textarea
          className={`${field("message")} resize-none`}
          id="c-message"
          onChange={(e) => update("message", e.target.value)}
          placeholder={tr("Tell us more about your inquiry...", "Nooga sheeg wax dheeraad ah oo ku saabsan su'aashaada...")}
          rows={5}
          value={values.message}
        />
        {errors.message ? <p className="text-xs text-rose-500">{errors.message}</p> : null}
      </div>
      {/* Hidden from people; bots tend to fill every field. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input autoComplete="off" onChange={(e) => setWebsite(e.target.value)} tabIndex={-1} value={website} />
        </label>
      </div>
      <button
        className="w-full bg-accent text-white py-3.5 rounded-md font-bold hover:brightness-105 active:scale-[0.98] transition-all disabled:opacity-70"
        disabled={status === "sending"}
        type="submit"
      >
        {status === "sending" ? tr("Sending...", "Waa la dirayaa...") : tr("Send Message", "Dir Fariinta")}
      </button>
      {status === "sent" ? (
        <p className="rounded-lg bg-accent/10 px-4 py-3 text-sm text-primary dark:text-slate-200" role="status">
          {tr(
            "Thank you. Your message has been sent and our team will reply by email.",
            "Mahadsanid. Fariintaada waa la diray, kooxdayaduna waxay kaaga jawaabi doontaa email.",
          )}
        </p>
      ) : null}
      {status === "error" ? (
        <p className="rounded-lg bg-rose-100 px-4 py-3 text-sm text-rose-700" role="alert">
          {serverError ||
            tr(
              "We could not send your message. Please try again, or write to us at",
              "Ma awoodnay inaan fariintaada dirno. Fadlan mar kale isku day, ama nooga qor",
            )}{" "}
          {!serverError ? (
            <a className="font-bold underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          ) : null}
        </p>
      ) : null}
    </form>
  );
}
