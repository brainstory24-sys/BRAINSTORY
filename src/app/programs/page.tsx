import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionTitle from "@/components/SectionTitle";
import PageHero from "@/components/PageHero";
import PostCover from "@/components/PostCover";
import RelatedContent from "@/components/RelatedContent";
import Reveal from "@/components/Reveal";
import { listPublicContent } from "@/lib/content";
import { getLang, localized, pick } from "@/lib/i18n";
import { getPublishedPrograms } from "@/lib/programs";

export const metadata: Metadata = {
  title: "Programs | Brain Story Organization",
};

const PAD = "px-4 sm:px-8 lg:px-12";

const groups = [
  { en: "Internally displaced families", so: "Qoysaska gudaha ku barakacay" },
  { en: "Survivors of gender-based violence", so: "Dadka ka badbaaday rabshadaha ku salaysan jinsiga" },
  { en: "Women and children affected by violence", so: "Haweenka iyo carruurta ay rabshaduhu saameeyeen" },
  { en: "Youth at risk of recruitment", so: "Dhallinyarada halista ugu jirta in la qorto" },
  { en: "Ex-combatants and security personnel", so: "Dagaalyahannadii hore iyo shaqaalaha amniga" },
  { en: "Persons with disabilities", so: "Dadka naafada ah" },
  { en: "People living with HIV", so: "Dadka la nool HIV" },
  { en: "Frontline and protection workers", so: "Shaqaalaha safka hore iyo kuwa ilaalinta" },
];

const principles = [
  { icon: "health_and_safety", en: "Safety and confidentiality", so: "Badbaado iyo sir-ilaalin", textEn: "Groups agree on confidentiality, voluntary sharing and respectful listening before each session.", textSo: "Ka hor kulan kasta, kooxuhu waxay ku heshiiyaan sir-ilaalinta, wadaagista ikhtiyaariga ah iyo dhegaysiga ixtiraamka leh." },
  { icon: "language", en: "Rooted in Somali culture", so: "Ku salaysan dhaqanka Soomaaliyeed", textEn: "Sessions take place in Somali and draw on storytelling, poetry, Xeer, faith and the experience of elders.", textSo: "Kulamadu waxay ku baxaan Af-Soomaali, waxayna ka faa’iidaystaan sheekooyinka, gabayada, Xeerka, diinta iyo waayo-aragnimada odayaasha." },
  { icon: "handshake", en: "Healing and peacebuilding", so: "Bogsiin iyo nabad-dhisid", textEn: "Healing circles help communities discuss intergenerational trauma and its links to clan conflict and violent extremism.", textSo: "Kulamada bogsiintu waxay bulshooyinka ka caawiyaan ka hadalka dhaawaca nafsiga ah ee jiilasha isu gudba iyo xiriirka uu la leeyahay colaadaha beelaha iyo xagjirnimada rabshadaha wadata." },
  { icon: "groups", en: "Inclusive participation", so: "Ka-qaybgal loo dhan yahay", textEn: "Women, young people and persons with disabilities take part and help lead sessions.", textSo: "Haweenka, dhallinyarada iyo dadka naafada ahi way ka qaybqaataan kulamada, waxayna gacan ka geystaan hoggaamintooda." },
  { icon: "volunteer_activism", en: "Practical skills", so: "Xirfado wax ku ool ah", textEn: "Participants practise psychological first aid, peaceful communication, safety planning and survivor-centred referral.", textSo: "Ka-qaybgalayaashu waxay ku tababartaan gargaarka koowaad ee nafsiga ah, wada-hadalka nabadeed, qorshaynta badbaadada iyo gudbinta ku salaysan baahida qofka ka badbaaday rabshadaha." },
  { icon: "assessment", en: "Assessment and learning", so: "Qiimayn iyo waxbarasho", textEn: "BSO assesses activities before and after delivery, reports the limits of the results and applies what it learns.", textSo: "BSO waxay qiimaysaa hawlaha ka hor iyo ka dib fulinta, waxay sheegtaa xaddidaadaha natiijooyinka, waxayna ku dhaqantaa wixii ay ka barato." },
];

export const dynamic = "force-dynamic";

export default async function ProgramsPage() {
  const [lang, programs, projects] = await Promise.all([
    getLang(),
    getPublishedPrograms(),
    listPublicContent("projects"),
  ]);
  const tr = (en: string, so: string) => pick(lang, en, so);
  const projectDate = new Intl.DateTimeFormat(lang === "so" ? "so-SO" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const programTitle = (program: (typeof programs)[number]) =>
    lang === "so" && program.title_so?.trim() ? program.title_so : program.title;
  const programDescription = (program: (typeof programs)[number]) =>
    lang === "so" && program.description_so?.trim() ? program.description_so : program.description;
  const [featured, ...others] = programs;

  return (
    <main className="bg-background-light dark:bg-background-dark text-primary dark:text-slate-100 min-h-screen flex flex-col">
      <Header />

      <PageHero
        crumb="Programs"
        subtitle={tr(
          "Brain Story works across five programme pillars to make mental health and psychosocial support accessible to Somali communities.",
          "Brain Story waxay ka shaqaysaa shan tiir si bulshooyinka Soomaaliyeed ay u helaan daryeelka caafimaadka maskaxda iyo taageerada nafsi-bulsho.",
        )}
        title={tr("Our Programs", "Barnaamijyadayada")}
      />

      {/* Featured */}
      {featured ? (
        <section className="w-full bg-[#f3f6f5] px-4 pb-16 dark:bg-background-dark sm:px-8 lg:px-12">
          <Link
            className="group mx-auto grid max-w-(--public-shell-width) overflow-hidden rounded-lg border border-neutral-soft dark:border-slate-700 lg:grid-cols-2"
            href="/contact"
          >
            <div className="relative aspect-[16/10] w-full min-w-0 self-stretch overflow-hidden bg-slate-200 dark:bg-white/5 lg:min-h-80">
              {featured.image_url ? (
                <PostCover imageUrl={featured.image_url} title={programTitle(featured)} />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-[#e6f0ed] text-accent/45 dark:bg-white/5">
                  <span className="material-symbols-outlined text-[96px]">{featured.icon}</span>
                </div>
              )}
            </div>
            <div className="min-w-0 self-center p-5 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-md bg-accent px-3 py-1 font-bold text-white">
                  {tr("Program", "Barnaamij")}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500">
                  <span className="material-symbols-outlined text-[16px]">{featured.icon}</span>
                  Brain Story
                </span>
              </div>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight transition-colors group-hover:text-accent md:text-4xl">
                {programTitle(featured)}
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                {programDescription(featured)}
              </p>
              <p className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-accent transition-all group-hover:gap-2.5">
                {tr("Get involved", "Ka qayb qaado")}
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </p>
            </div>
          </Link>
        </section>
      ) : null}

      {/* All programs */}
      <section className="w-full px-4 py-16 sm:px-8 lg:px-12" id="all-programs">
        <div className="mx-auto max-w-(--public-shell-width)">
          <SectionTitle
            eyebrow={tr("What we offer", "Waxa aan bixino")}
            size="md"
            title={tr("Comprehensive mental health initiatives", "Hindisayaal caafimaad maskaxeed oo dhammaystiran")}
          >
            {tr(
              "Safe spaces, practical skills and access to care help people recover from trauma and strengthen their communities’ ability to prevent violence and resolve conflict.",
              "Goobo ammaan ah, xirfado wax ku ool ah iyo helitaanka daryeelku waxay dadka ka caawiyaan inay ka soo kabtaan dhaawaca nafsiga ah. Waxay sidoo kale bulshada ka caawiyaan ka hortagga rabshadaha iyo xallinta colaadaha.",
            )}
          </SectionTitle>

          {others.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
              {others.map((program) => (
                <Reveal key={program.id}>
                  <Link className="group flex h-full flex-col overflow-hidden rounded-lg border border-neutral-soft pb-5 dark:border-slate-700" href="/contact">
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-200 dark:bg-white/5">
                      {program.image_url ? (
                        <PostCover imageUrl={program.image_url} title={programTitle(program)} />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center bg-[#e6f0ed] text-accent/45 dark:bg-white/5">
                          <span className="material-symbols-outlined text-[72px]">{program.icon}</span>
                        </div>
                      )}
                    </div>
                    <p className="mt-4 flex items-center gap-1.5 px-5 text-xs font-semibold">
                      <span className="material-symbols-outlined text-[16px] text-accent">{program.icon}</span>
                      <span className="text-accent">{tr("Program", "Barnaamij")}</span>
                    </p>
                    <h3 className="mt-1.5 px-5 text-lg font-bold leading-snug transition-colors group-hover:text-accent">
                      {programTitle(program)}
                    </h3>
                    <p className="mt-2 whitespace-pre-line px-5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {programDescription(program)}
                    </p>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      {/* Who we serve and how we work */}
      <section className={`w-full bg-primary ${PAD} py-16 text-white md:py-20`}>
        <Reveal className="mx-auto grid max-w-(--public-shell-width) gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionTitle
              eyebrow={tr("Who we serve", "Cidda aan u adeegno")}
              light
              size="md"
              title={tr("Care for those most affected", "Daryeel loogu talagalay kuwa ugu dhibaateysan")}
            />
            <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
              {groups.map((group) => (
                <li key={group.en} className="flex items-center gap-3 border-b border-white/10 py-3.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-white">
                    <svg aria-hidden="true" className="h-3 w-3" fill="none" viewBox="0 0 12 12">
                      <path d="M2.6 6.4l2.1 2.1 4.7-4.9" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
                    </svg>
                  </span>
                  <span className="text-sm font-medium">{tr(group.en, group.so)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <SectionTitle
              eyebrow={tr("How we work", "Sida aan u shaqayno")}
              light
              size="md"
              title={tr("Principles behind every program", "Mabaadi'da ka dambeeya barnaamij kasta")}
            />
            <ul className="mt-8">
              {principles.map((item) => (
                <li key={item.en} className="flex items-start gap-4 border-b border-white/10 py-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-emerald-300">
                    <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                  </span>
                  <div>
                    <p className="font-bold">{tr(item.en, item.so)}</p>
                    <p className="mt-0.5 text-sm text-slate-300">{tr(item.textEn, item.textSo)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <RelatedContent
        title={tr("Projects and activities", "Mashaariicda iyo hawlaha")}
        items={projects.map((project) => {
          const date = Date.parse(String(project.start_date || project.end_date));
          return {
            href: `/projects/${encodeURIComponent(project.id)}`,
            title: localized(project, "title", lang),
            image: String(project.image_url).trim(),
            meta: Number.isFinite(date) ? projectDate.format(date) : String(project.location).trim(),
          };
        })}
      />

      {/* Partner */}
      <section className={`w-full bg-[#f3f6f5] ${PAD} py-14 dark:bg-background-dark`}>
        <Reveal className="mx-auto flex max-w-(--public-shell-width) flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
              <span className="material-symbols-outlined text-[26px]">handshake</span>
            </span>
            <div className="max-w-[640px]">
              <h2 className="text-2xl font-extrabold">{tr("Partner with us", "Nala shaqayso")}</h2>
              <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
                {tr(
                  "Want to bring one of these programs to your community or support our work?",
                  "Ma rabtaa inaad mid ka mid ah barnaamijyadan gaarsiiso bulshadaada ama aad taageerto shaqadayada?",
                )}
              </p>
            </div>
          </div>
          <Link
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-md bg-primary px-7 text-sm font-bold text-white transition-colors hover:bg-primary/85"
            href="/contact"
          >
            {tr("Get in touch", "Nala soo xiriir")}
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </Link>
        </Reveal>
      </section>

      {/* Immediate help */}
      <section className="w-full bg-primary px-4 py-16 text-white sm:px-8 md:py-20 lg:px-12">
        <Reveal className="mx-auto grid max-w-(--public-shell-width) items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-300">
              <span className="material-symbols-outlined text-[20px]">support_agent</span>
              {tr("Support", "Taageero")}
            </p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              {tr("Crisis response and first aid", "Wax ka qabashada xaaladaha degdegga ah iyo gargaarka koowaad")}
            </h2>
            <p className="mt-4 max-w-[640px] leading-relaxed text-slate-300">
              {tr(
                "We train teachers, imams and community leaders to recognise and respond to crises. Psychological first aid provides initial support and helps connect people to professional care when needed.",
                "Waxaan tababarnaa macallimiinta, imaamyada iyo hoggaamiyeyaasha bulshada si ay u gartaan ugana jawaabaan xaaladaha degdegga ah. Gargaarka koowaad ee nafsiga ahi wuxuu bixiyaa taageero bilow ah, wuxuuna dadka ku xiraa daryeel xirfadeed marka loo baahdo.",
              )}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link
              className="inline-flex h-12 items-center justify-center rounded-md bg-accent px-6 text-sm font-bold text-white transition-all hover:brightness-110"
              href="/contact"
            >
              {tr("Contact our team", "La xiriir kooxdayada")}
            </Link>
            <Link
              className="inline-flex h-12 items-center justify-center rounded-md border border-white/40 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
              href="/articles"
            >
              {tr("View Resources", "Arag Agabka")}
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />
    </main>
  );
}
