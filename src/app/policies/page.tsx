import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FeaturedPageIntro from "@/components/FeaturedPageIntro";
import { listPublicContent } from "@/lib/content";
import { getDictionary, getLang, localized, pick } from "@/lib/i18n";
import { getSiteSettings, siteImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Policies | Brain Story Organization",
};

export const dynamic = "force-dynamic";

const PAD = "px-4 sm:px-8 lg:px-12";

export default async function PoliciesPage() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const policies = await listPublicContent("policies");
  const settings = await getSiteSettings();

  return (
    <main className="bg-background-light dark:bg-background-dark text-primary dark:text-slate-100 min-h-screen flex flex-col">
      <Header />

      <FeaturedPageIntro
        image={siteImage(settings, "policies_image")}
        subtitle={pick(lang, "Our activities follow the Do No Harm principle and UN guidance on safe, inclusive and meaningful engagement.", "Hawlahayagu waxay raacaan mabda’a waxyeello ha geysan iyo hagidda Qaramada Midoobay ee ka-qaybgal ammaan ah, loo dhan yahay oo macno leh.")}
        title={t.policies}
      >
        <h2>{pick(lang, "Safeguarding and ethics", "Ilaalinta iyo anshaxa")}</h2>
        <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
          {pick(
            lang,
            "We agree on ground rules, protect confidentiality, keep personal sharing voluntary and use informed consent and safe referrals in survivor support.",
            "Waxaan ku heshiinnaa xeerarka kulanka, ilaalinnaa sirta, qofkana u daynaa inuu go’aansado inuu waayo-aragnimadiisa la wadaago. Taageerada dadka ka badbaaday rabshaduhu waxay ku dhisan tahay oggolaansho xog-ogaal ah iyo gudbin ammaan ah.",
          )}
        </p>
      </FeaturedPageIntro>

      {policies.length > 0 ? (
        <section className={`w-full ${PAD} py-12 md:py-16`}>
          <div className="mx-auto max-w-(--public-shell-width)">
            <ul className="border-b border-neutral-soft dark:border-slate-700">
              {policies.map((policy) => (
                <li key={policy.id} className="border-t border-neutral-soft dark:border-slate-700">
                  <Link
                    className="group flex items-center gap-5 py-7 transition-colors"
                    href={`/policies/${String(policy.slug)}`}
                  >
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                      <span className="material-symbols-outlined text-[22px]">verified_user</span>
                    </span>
                    <span className="flex-1 text-xl font-extrabold transition-colors group-hover:text-accent">
                      {localized(policy, "title", lang)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-bold text-accent">
                      {t.readPolicy}
                      <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <Footer />
    </main>
  );
}
