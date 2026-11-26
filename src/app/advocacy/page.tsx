import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ComingSoon from "@/components/ComingSoon";
import FeaturedPageIntro from "@/components/FeaturedPageIntro";
import { getDictionary, getLang, localized, paragraphs, pick } from "@/lib/i18n";
import { getPublicSiteSettings, siteImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Human Rights & Advocacy | Brain Story Organization",
};

export const dynamic = "force-dynamic";

const PAD = "px-4 sm:px-8 lg:px-12";

export default async function AdvocacyPage() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const settings = await getPublicSiteSettings();

  const pillars = [
    { icon: "balance", title: t.rightsTitle, body: localized(settings, "advocacy_rights", lang) },
    { icon: "forum", title: t.stigmaTitle, body: localized(settings, "advocacy_stigma", lang) },
    { icon: "diversity_3", title: t.inclusionTitle, body: localized(settings, "advocacy_inclusion", lang) },
    { icon: "campaign", title: t.advocacyPillar, body: localized(settings, "advocacy_advocacy", lang) },
  ].filter((pillar) => pillar.body.trim());

  const intro = paragraphs(localized(settings, "advocacy_intro", lang))[0];
  const [featured, ...remaining] = pillars;

  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      <FeaturedPageIntro
        image={siteImage(settings, "advocacy_image")}
        subtitle={
          intro ??
          pick(
            lang,
            "Our approach to mental health rights, stigma reduction, inclusion and advocacy.",
            "Habka aan u raacno xuquuqda caafimaadka maskaxda, yareynta ceebaynta, ka-qaybgalka dhammaan iyo u-doodista.",
          )
        }
        title={t.advocacyTitle}
      >
        {featured ? (
          <>
            <h2>{featured.title}</h2>
            <div className="mt-4 grid gap-3 leading-relaxed text-slate-600 dark:text-slate-300">
              {paragraphs(featured.body).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
          </>
        ) : <ComingSoon icon="balance" message={t.comingSoon} />}
      </FeaturedPageIntro>

      {remaining.length > 0 ? (
        <section className={`w-full ${PAD} py-14 md:py-20`}>
          <div className="mx-auto max-w-(--public-shell-width)">
            <div className="grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
              {remaining.map((pillar) => (
                <article key={pillar.title} className="border-t-2 border-primary pt-6 dark:border-white">
                  <h2 className="text-2xl font-extrabold">{pillar.title}</h2>
                  <div className="mt-4 flex max-w-[560px] flex-col gap-3 leading-relaxed text-slate-600 dark:text-slate-300">
                    {paragraphs(pillar.body).map((paragraph, i) => (
                      <p key={i}>{paragraph}</p>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className={`w-full bg-[#f3f6f5] ${PAD} py-14 dark:bg-background-dark`}>
        <div className="mx-auto flex max-w-(--public-shell-width) flex-col items-start justify-between gap-5 md:flex-row md:items-center">
          <h2 className="text-2xl font-extrabold">{t.impactTitle}</h2>
          <Link
            className="inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary/85"
            href="/impact"
          >
            {t.impactTitle}
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
