import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import { getLang, pick } from "@/lib/i18n";

export type LegalSection = {
  heading: string;
  paragraphs?: string[];
  items?: string[];
};

type LegalPageProps = {
  title: string;
  intro: string;
  updated: string;
  sections: LegalSection[];
};

/** Layout shared by the Privacy Policy and Terms and Conditions pages. */
export default async function LegalPage({ title, intro, updated, sections }: LegalPageProps) {
  const lang = await getLang();
  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      <PageHero subtitle={intro} title={title}>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">{pick(lang, "Last updated", "Markii ugu dambaysay la cusboonaysiiyay")}: {updated}</p>
      </PageHero>

      <section className="w-full px-4 py-14 sm:px-8 md:py-20 lg:px-12">
        <div className="mx-auto max-w-(--public-shell-width)">
          <div className="max-w-[760px]">
            {sections.map((section, index) => (
              <div key={section.heading} className={index > 0 ? "mt-10" : ""}>
                <h2 className="text-xl font-extrabold">
                  {index + 1}. {section.heading}
                </h2>
                {section.paragraphs?.map((text) => (
                  <p key={text} className="mt-3 leading-relaxed text-slate-700 dark:text-slate-300">
                    {text}
                  </p>
                ))}
                {section.items ? (
                  <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed text-slate-700 dark:text-slate-300">
                    {section.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
