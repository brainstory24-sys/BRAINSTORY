import type { Metadata } from "next";
import SiteImage from "@/components/SiteImage";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionTitle from "@/components/SectionTitle";
import PageHero from "@/components/PageHero";
import DonateForm from "@/components/DonateForm";
import Reveal from "@/components/Reveal";
import { getDictionary, getLang, localized, pick } from "@/lib/i18n";
import { getSiteSettings, siteImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Donate | Brain Story Organization",
};

export const dynamic = "force-dynamic";

const PAD = "px-4 sm:px-8 lg:px-12";

const uses = [
  {
    icon: "health_and_safety",
    title: "Trauma-Informed Care",
    text: "Supports trauma-focused care and group counselling for survivors of war, violence and displacement.",
    titleSo: "Daryeel Ku Salaysan Naxdinta",
    textSo: "Waxay taageertaa daryeelka dhaawaca nafsiga ah iyo la-talinta kooxeed ee dadka ka badbaaday dagaalka, rabshadaha iyo barakaca.",
  },
  {
    icon: "diversity_3",
    title: "Community Programs",
    text: "Supports community healing circles and peer networks for people coping with grief, trauma or addiction.",
    titleSo: "Barnaamijyada Bulshada",
    textSo: "Waxay taageertaa kulamada bogsiinta bulshada iyo kooxaha isku filka ah ee dadka la tacaalaya murugada, dhaawaca nafsiga ah ama balwadda.",
  },
  {
    icon: "school",
    title: "Mental Health Advocacy",
    text: "Supports mental health and human rights training for local leaders and health workers.",
    titleSo: "U-doodista Caafimaadka Maskaxda",
    textSo: "Waxay taageertaa tababarka hoggaamiyeyaasha deegaanka iyo shaqaalaha caafimaadka ee ku saabsan caafimaadka maskaxda iyo xuquuqda aadanaha.",
  },
];

export default async function DonatePage() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const tr = (en: string, so: string) => pick(lang, en, so);
  const settings = await getSiteSettings();

  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      <PageHero
        aside={
          <div className="rounded-lg bg-white p-7 dark:bg-slate-800 md:p-9">
            <DonateForm
              donateLabel={t.donateNow}
              lang={lang}
              externalNotice={t.donateExternal}
              note={localized(settings, "donation_note", lang)}
              url={settings.donation_url.trim()}
            />
          </div>
        }
        crumb="Donate"
        subtitle={tr(
          "Fund a healing-circle programme, frontline training or an awareness campaign in a new district.",
          "Maalgeli barnaamij kulamo bogsiin ah, tababarka shaqaalaha safka hore ama olole wacyigelin ah oo laga fuliyo degmo cusub.",
        )}
        title={tr("Support Brain Story’s work", "Taageer shaqada Brain Story")}
      >
        <div className="relative mt-8 aspect-[16/10] max-w-[560px] overflow-hidden rounded-lg ">
          <SiteImage
            alt={tr("Brain Story community session", "Kulan bulsho oo Brain Story")}
            className="object-cover"
            fill
            sizes="(max-width: 1024px) 100vw, 45vw"
            src={siteImage(settings, "donate_image")}
          />
        </div>
      </PageHero>

      {/* Where your money goes */}
      <section className={`w-full bg-primary ${PAD} py-16 text-white md:py-20`}>
        <Reveal className="mx-auto max-w-(--public-shell-width)">
          <SectionTitle light size="md" title={tr("Where your money goes", "Halka lacagtaadu aado")} />
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {uses.map((item) => (
              <div key={item.title} className="border-t border-white/20 pt-6">
                <span className="material-symbols-outlined text-[22px] text-accent">{item.icon}</span>
                <h3 className="mt-6 text-lg font-bold">{tr(item.title, item.titleSo)}</h3>
                <p className="mt-2 max-w-[320px] text-sm leading-relaxed text-slate-300">{tr(item.text, item.textSo)}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Transparency */}
      <section className={`w-full bg-[#f3f6f5] ${PAD} py-16 dark:bg-background-dark`}>
        <Reveal className="mx-auto max-w-(--public-shell-width)">
          <div className="flex flex-col items-start justify-between gap-6 rounded-lg bg-[#e6f0ed] px-8 py-9 dark:bg-white/5 md:flex-row md:items-center md:px-10">
            <div className="flex items-start gap-4">
              <span className="material-symbols-outlined mt-0.5 text-[22px] text-accent">verified_user</span>
              <div className="max-w-[640px]">
                <h2 className="text-xl font-extrabold">{tr("Transparency", "Daahfurnaan")}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {tr(
                    "We use pre- and post-activity assessments, report what changed and explain the limits of the results.",
                    "Waxaan samaynaa qiimayn ka hor iyo ka dib hawl kasta, waxaan ka warbixinnaa wixii isbeddelay, waxaanan sharaxnaa xaddidaadaha natiijooyinka.",
                  )}
                </p>
              </div>
            </div>
            <Link
              className="inline-flex h-11 shrink-0 items-center rounded-md bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary/85"
              href="/impact"
            >
              {t.impactTitle}
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  );
}
