import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ComingSoon from "@/components/ComingSoon";
import FeaturedPageIntro from "@/components/FeaturedPageIntro";
import { getDictionary, getLang, localized, paragraphs, pick, type Lang } from "@/lib/i18n";
import { getPublicSiteSettings, siteImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Governance | Brain Story Organization",
};

export const dynamic = "force-dynamic";

const PAD = "px-4 sm:px-8 lg:px-12";

function formatDate(value: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang === "so" ? "so-SO" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(value));
}

export default async function GovernancePage() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const settings = await getPublicSiteSettings();

  const facts = [
    { icon: "account_balance", label: t.registeredWith, value: settings.registration_body.trim() },
    { icon: "badge", label: t.registrationNumber, value: settings.registration_number.trim() },
    {
      icon: "event",
      label: t.registrationDate,
      value: settings.registration_date ? formatDate(settings.registration_date, lang) : "",
    },
  ].filter((fact) => fact.value);
  const governance = paragraphs(localized(settings, "governance_text", lang));

  return (
    <main className="bg-background-light dark:bg-background-dark text-primary dark:text-slate-100 min-h-screen flex flex-col">
      <Header />

      <FeaturedPageIntro
        image={siteImage(settings, "governance_image")}
        subtitle={pick(
          lang,
          "How Brain Story Organization is registered, governed and held accountable.",
          "Sida Brain Story Organization loo diiwaangeliyay, loo maamulo, loona xisaabtamo.",
        )}
        title={t.governance}
      >
        <h2>{pick(lang, "Governance and accountability", "Maamul iyo isla-xisaabtan")}</h2>
        {governance.length > 0 ? (
          <div className="mt-4 grid gap-3 leading-relaxed text-slate-600 dark:text-slate-300">
            {governance.map((text, index) => <p key={index}>{text}</p>)}
          </div>
        ) : facts.length === 0 ? <ComingSoon icon="gavel" message={t.comingSoon} /> : null}
      </FeaturedPageIntro>

      {facts.length > 0 ? (
        <section className={`w-full ${PAD} py-12 md:py-16`}>
          <div className="mx-auto grid max-w-(--public-shell-width) gap-4 sm:grid-cols-3">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex items-start gap-4 rounded-lg border border-neutral-soft bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                  <span className="material-symbols-outlined">{fact.icon}</span>
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {fact.label}
                  </p>
                  <p className="mt-1 break-words font-bold">{fact.value}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <Footer />
    </main>
  );
}
