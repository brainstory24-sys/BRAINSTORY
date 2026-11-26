import type { Metadata } from "next";
import SiteImage from "@/components/SiteImage";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionTitle from "@/components/SectionTitle";
import Counter from "@/components/Counter";
import Partners from "@/components/Partners";
import TeamSection from "@/components/TeamSection";
import Reveal from "@/components/Reveal";
import { listPublicContent } from "@/lib/content";
import { getDictionary, getLang, localized, paragraphs, pick } from "@/lib/i18n";
import { getPublicSiteSettings, siteImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us | Brain Story Organization",
};

const WRAP = "mx-auto w-full max-w-(--public-shell-width) px-4 sm:px-8 lg:px-12";
const PAGE_BG = "bg-[#f3f6f5] dark:bg-background-dark";

const values = [
  { icon: "favorite", title: "Empathy", text: "Compassion, active listening and care without judgement.", titleSo: "Dareen-wadaag", textSo: "Naxariis, dhegaysi feejigan iyo daryeel aan qofka lagu xukumin." },
  { icon: "groups", title: "Inclusivity", text: "Quality support regardless of gender, clan, ability or status.", titleSo: "Ka-qaybgal dhammaan", textSo: "Taageero tayo leh oo qof walba heli karo, iyadoo aan loo eegin jinsiga, beesha, awoodda ama xaaladda qofka." },
  { icon: "verified_user", title: "Integrity", text: "Transparency, ethics and professional excellence.", titleSo: "Daacadnimo", textSo: "Daahfurnaan, anshax iyo xirfad wanaag." },
  { icon: "language", title: "Cultural Relevance", text: "Respect for Somali traditions alongside modern, trauma-informed methods.", titleSo: "Ku habboonaanta Dhaqanka", textSo: "Ixtiraamka dhaqanka Soomaaliyeed iyo adeegsiga habab casri ah oo tixgeliya dhaawaca nafsiga ah." },
  { icon: "campaign", title: "Advocacy", text: "Defending the rights of people with mental health conditions and advocating for support in national systems.", titleSo: "U-doodis", textSo: "Difaaca xuquuqda dadka qaba xaaladaha caafimaadka maskaxda iyo u-doodista in taageerada lagu daro nidaamyada qaranka." },
];

const facts = [
  { label: "Founded", value: "2022", labelSo: "La aasaasay", valueSo: "2022" },
  { label: "Led by", value: "Somali-led and woman-led", labelSo: "Waxay hoggaamiyaan", valueSo: "Urur Soomaaliyeed oo haweeney hoggaamiso" },
  { label: "Based in", value: "Mogadishu", labelSo: "Fadhigeedu waa", valueSo: "Muqdisho" },
  { label: "Approach", value: "Trauma-informed care", labelSo: "Habka", valueSo: "Daryeel ku salaysan naxdinta" },
];

const mission =
  "To promote mental and emotional wellbeing by providing accessible, holistic and evidence-based mental health care to Somali communities. Through community-based interventions, education, advocacy and professional support, we dismantle stigma, strengthen psychosocial resilience, and create inclusive spaces for healing, growth and empowerment.";
const vision =
  "A Somalia where mental health is understood, respected and equitably supported. We envision resilient communities where individuals, families and institutions have the emotional strength and psychological tools to heal from trauma, build peaceful lives, and shape a more just and healthy future.";

const MISSION_SO =
  "Inaan kobcino fayoobaanta maskaxda iyo shucuurta annagoo bixinayna daryeel caafimaad maskaxeed oo la heli karo, dhammaystiran oo cilmi ku salaysan bulshooyinka Soomaalida. Waxaan adeegsanaynaa hawlo bulsho, waxbarasho, u-doodis iyo taageero xirfadeed si aan u yarayno ceebaynta, u xoojinno adkaysiga nafsi-bulsho, una abuurno goobo loo dhan yahay oo lagu bogsado, lagu kobco, laguna awoodo in wax la qabsado.";
const VISION_SO =
  "Soomaaliya caafimaadka maskaxda laga fahmo, laga ixtiraamo, loogana taageero si caddaalad ah. Waxaan ku riyoonaa bulshooyin adkaysi leh halkaas oo shakhsiyaadka, qoysaska iyo hay'adaha ay leeyihiin xoogga shucuureed iyo qalabka nafsiga ah ee ay uga bogsoon karaan naxdinta, ku dhisan karaan nolol nabadeed, una qaabayn karaan mustaqbal ka caddaalad badan oo ka caafimaad qabo.";

/** First sentence as a large statement, the rest as supporting text. */
function splitLead(text: string): { lead: string; rest: string } {
  const match = text.match(/^(.+?[.!?])\s+([\s\S]*)$/);
  return match ? { lead: match[1], rest: match[2] } : { lead: text, rest: "" };
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`text-xs font-bold uppercase tracking-widest ${light ? "text-emerald-300" : "text-accent"}`}
    >
      {children}
    </span>
  );
}

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const settings = await getPublicSiteSettings();
  const achievements = await listPublicContent("achievements");

  const profile = paragraphs(localized(settings, "profile_text", lang));
  const storyParagraphs =
    profile.length > 0
      ? profile
      : [
          "Founded in 2022, Brain Story Organization (BSO) is a Somali-led non-profit dedicated to addressing the deep and enduring mental health crisis in Somalia, a country that has endured over three decades of armed conflict, forced displacement, and institutional collapse.",
          "Our mission is to provide comprehensive, culturally attuned, and trauma-informed mental health care across the nation, especially for communities most affected by war, poverty, marginalization, and systemic neglect.",
        ].map((text, index) =>
          lang === "so"
            ? [
                "Brain Story Organization (BSO), oo la aasaasay 2022, waa urur aan faa'iido doon ahayn oo ay hoggaamiyaan Soomaalidu, u heellan wax ka qabashada dhibaatada cunaqabataynta ah ee caafimaadka maskaxda ee Soomaaliya, waddan ku soo jiray in ka badan soddon sano oo dagaal hubaysan, barakac qasab ah iyo burbur hay'adeed.",
                "Hadafkayagu waa inaan dalka oo dhan ka bixinno daryeel caafimaad maskaxeed oo dhammaystiran, la jaanqaadaya dhaqanka, oo ku salaysan naxdinta, gaar ahaan bulshooyinka ugu dhibaateysan dagaalka, saboolnimada, la-saaridda iyo dayaca nidaamka.",
              ][index]
            : text,
        );
  const leaderName = settings.leader_name.trim();
  const leaderTitle = localized(settings, "leader_title", lang);
  const leaderBio = paragraphs(localized(settings, "leader_bio", lang));
  const hasLeader = Boolean(leaderName || leaderBio.length > 0);

  const tr = (en: string, so: string) => pick(lang, en, so);
  const missionText = splitLead(lang === "so" ? MISSION_SO : mission);
  const visionText = splitLead(lang === "so" ? VISION_SO : vision);

  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      {/* Hero */}
      <section className={PAGE_BG}>
        <div className={`${WRAP} pt-12`}>
          <div className="grid items-end gap-6 lg:grid-cols-12">
            <h1 className="text-4xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:col-span-8 lg:text-[3.5rem] [text-wrap:balance]">
              {tr("Advancing Mental Health in Somalia", "Horumarinta Caafimaadka Maskaxda ee Soomaaliya")}
            </h1>
            <p className="leading-relaxed text-slate-600 dark:text-slate-300 lg:col-span-4 lg:pb-2">
              {tr(
                "Founded in Mogadishu in 2022, BSO provides culturally grounded, trauma-informed care and supports grassroots peacebuilding and reconciliation.",
                "BSO waxaa lagu aasaasay Muqdisho sannadkii 2022. Waxay bixisaa daryeel la jaanqaadaya dhaqanka oo tixgeliya dhaawaca nafsiga ah, waxayna taageertaa nabad-dhisidda iyo dib-u-heshiisiinta bulshada.",
              )}
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:h-[440px] lg:grid-cols-12">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg lg:col-span-8 lg:aspect-auto">
              <SiteImage
                alt={tr("Brain Story community session", "Kulan bulsho oo Brain Story")}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 66vw"
                src={siteImage(settings, "about_image_main")}
              />
            </div>
            <div className="grid grid-cols-2 gap-4 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg lg:aspect-auto">
                <SiteImage
                  alt={tr("Community meeting", "Kulan bulsho")}
                  className="object-cover"
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  src={siteImage(settings, "about_image_second")}
                />
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg lg:aspect-auto">
                <SiteImage
                  alt={tr("Support group session", "Kulan kooxda taageerada")}
                  className="object-cover"
                  fill
                  sizes="(max-width: 1024px) 50vw, 33vw"
                  src={siteImage(settings, "about_image_third")}
                />
              </div>
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-2 border-t border-primary/15 dark:border-white/15 lg:grid-cols-4">
            {facts.map((fact, index) => (
              <div
                key={fact.label}
                className={`px-4 py-5 ${index > 0 ? "lg:border-l border-primary/15 dark:border-white/15" : "pl-0"} ${
                  index % 2 === 1 ? "border-l border-primary/15 dark:border-white/15" : ""
                }`}
              >
                <dt className="text-xs text-slate-500 dark:text-slate-400">{tr(fact.label, fact.labelSo)}</dt>
                <dd className="mt-1 font-bold">{tr(fact.value, fact.valueSo)}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Our story */}
      <section className={`${PAGE_BG} pb-20 pt-12 md:pb-24`}>
        <Reveal className={`${WRAP} grid gap-10 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <SectionTitle size="md" title={tr("Who we are", "Waxa aan nahay")} />
          </div>
          <div className="lg:col-span-8">
            <p className="text-xl font-semibold leading-relaxed md:text-2xl">{storyParagraphs[0]}</p>
            {storyParagraphs.slice(1).map((text, index) => (
              <p key={index} className="mt-6 max-w-[640px] leading-relaxed text-slate-600 dark:text-slate-300">
                {text}
              </p>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Mission & vision */}
      <section className="bg-white py-16 dark:bg-background-dark/60 md:py-24">
        <Reveal className={`${WRAP} flex flex-col gap-5 md:block`}>
          <article className="rounded-lg bg-[#e6f0ed] p-8 dark:bg-white/5 md:w-[72%] md:p-10 md:pb-20">
            <p className="flex items-center gap-2 text-xs font-bold text-accent">
              <span className="material-symbols-outlined text-[18px]">target</span>
              {tr("Our Mission", "Hadafkayaga")}
            </p>
            <p className="mt-4 text-xl font-bold leading-snug md:text-2xl">{missionText.lead}</p>
            <p className="mt-4 max-w-[520px] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {missionText.rest}
            </p>
          </article>
          <article className="relative rounded-lg bg-primary p-8 text-white md:z-10 md:-mt-12 md:ml-auto md:w-[72%] md:p-10">
            <p className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <span className="material-symbols-outlined text-[18px]">visibility</span>
              {tr("Our Vision", "Aragtidayada")}
            </p>
            <p className="mt-4 text-xl font-bold leading-snug md:text-2xl">{visionText.lead}</p>
            <p className="mt-4 max-w-[520px] text-sm leading-relaxed text-slate-300">{visionText.rest}</p>
          </article>
        </Reveal>
      </section>

      {/* Core values */}
      <section className={`${PAGE_BG} py-16 md:py-24`}>
        <Reveal className={`${WRAP} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <SectionTitle eyebrow={tr("What guides us", "Waxa na hagaya")} title={tr("Our Core Values", "Qiyamkayaga Aasaasiga ah")} />
            </div>
          </div>

          <ul className="lg:col-span-7">
            {values.map((value, index) => (
              <li
                key={value.title}
                className="group grid grid-cols-[2.5rem_1fr] items-center gap-x-4 gap-y-1 border-t border-primary/15 py-6 transition-colors first:border-t-2 first:border-primary hover:bg-white sm:grid-cols-[2.5rem_3rem_1fr_1.2fr] sm:gap-x-6 sm:px-3 dark:border-white/15 dark:first:border-white dark:hover:bg-white/5"
              >
                <span className="text-sm font-bold tabular-nums text-slate-400 transition-colors group-hover:text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="hidden h-12 w-12 place-items-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-white sm:grid">
                  <span className="material-symbols-outlined text-[24px]">{value.icon}</span>
                </span>
                <h3 className="text-xl font-extrabold">{tr(value.title, value.titleSo)}</h3>
                <p className="col-start-2 text-slate-600 dark:text-slate-300 sm:col-start-auto">{tr(value.text, value.textSo)}</p>
              </li>
            ))}
            <li aria-hidden="true" className="border-t border-primary/15 dark:border-white/15" />
          </ul>
        </Reveal>
      </section>

      {/* Leadership */}
      {hasLeader ? (
        <section className={`${PAGE_BG} pb-16 md:pb-24`}>
          <Reveal className={WRAP}>
            <div className="grid items-center gap-8 rounded-lg bg-[#f3e9d8] p-6 dark:bg-white/10 md:p-10 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px] overflow-hidden rounded-lg bg-[#f8f3ea] dark:bg-white/10">
                  {settings.leader_photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt={leaderName} className="absolute inset-0 h-full w-full object-cover" src={settings.leader_photo} />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-accent/60">
                      <span className="material-symbols-outlined text-6xl">person</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="lg:col-span-8">
                <Eyebrow>{t.leadership}</Eyebrow>
                {leaderName ? <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">{leaderName}</h2> : null}
                {leaderTitle ? <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">{leaderTitle}</p> : null}
                <div className="mt-5 flex max-w-[640px] flex-col gap-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {leaderBio.map((text, index) => (
                    <p key={index}>{text}</p>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      ) : null}

      <TeamSection />

      {/* Why Somalia needs BSO */}
      <section className="bg-primary py-16 text-white md:py-24">
        <Reveal className={`${WRAP} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-7">
            <SectionTitle eyebrow={tr("The need", "Baahida")} light size="md" title={tr("Why Somalia Needs BSO", "Sababta Soomaaliya u Baahan tahay BSO")} />
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              <div className="border-t border-white/20 pt-5">
                <p className="text-5xl font-extrabold text-accent md:text-6xl">
                  <Counter suffix="%+" value={70} />
                </p>
                <p className="mt-3 max-w-[260px] text-sm text-slate-300">
                  {tr("Somalis under 30 years old.", "Dadka Soomaaliyeed ee ka yar 30 jir.")}
                </p>
              </div>
              <div className="border-t border-white/20 pt-5">
                <p className="text-5xl font-extrabold text-accent md:text-6xl">{tr("1 in 3", "1 ka mid ah 3")}</p>
                <p className="mt-3 max-w-[260px] text-sm text-slate-300">
                  {tr("Estimated share of Somalis affected by a mental health condition (WHO, 2020).", "Qiyaasta dadka Soomaaliyeed ee ay saamaysay xaalad caafimaad maskaxeed (WHO, 2020).")}
                </p>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-5 text-sm leading-relaxed text-slate-300 lg:col-span-5">
            <p>
              {tr(
                "Decades of conflict and displacement have left deep psychological scars on the Somali population. Many suffer in silence due to the severe social stigma surrounding mental illness.",
                "Tobanaan sano oo colaad iyo barakac ah ayaa dadka Soomaaliyeed ku reebay nabaro nafsi ah oo qoto dheer. Dad badan ayaa aamusnaan ku dhibaatoonaya sababo la xiriira ceebaynta bulsho ee xun ee ku xeeran cudurrada maskaxda.",
              )}
            </p>
            <p>
              {tr(
                "BSO exists to break this cycle. We provide the vital link between clinical expertise and community understanding, ensuring that trauma recovery is not a luxury, but a reality for everyone in Somalia.",
                "BSO waxay jirtaa si ay u jebiso wareegan. Waxaan bixinnaa isku-xirka muhiimka ah ee u dhexeeya khibradda caafimaad iyo fahamka bulshada, annagoo hubinayna in ka bogsoonida naxdinta aysan ahayn raaxo, ee ay tahay xaqiiqo qof kasta oo Soomaaliya joogaa.",
              )}
            </p>
          </div>
        </Reveal>
      </section>

      {/* Achievements */}
      {achievements.length > 0 ? (
        <section className={`${PAGE_BG} py-16 md:py-24`}>
          <Reveal className={`${WRAP} grid gap-10 lg:grid-cols-12`}>
            <div className="lg:col-span-4">
              <SectionTitle size="md" title={t.achievements} />
            </div>
            <ol className="relative flex flex-col gap-8 border-l border-accent/40 pl-7 lg:col-span-8">
              {achievements.map((item) => (
                <li key={item.id} className="relative">
                  <span className="absolute -left-[33px] top-1.5 h-2.5 w-2.5 rounded-full bg-accent" />
                  <p className="text-xs font-bold text-accent">
                    {new Intl.DateTimeFormat(lang === "so" ? "so-SO" : "en-US", {
                      month: "long",
                      year: "numeric",
                      timeZone: "UTC",
                    }).format(new Date(String(item.date)))}
                  </p>
                  <h3 className="mt-1 text-lg font-bold">{localized(item, "title", lang)}</h3>
                  {localized(item, "description", lang) ? (
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                      {localized(item, "description", lang)}
                    </p>
                  ) : null}
                  {item.evidence_url ? (
                    <a
                      className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-accent hover:underline"
                      href={String(item.evidence_url)}
                      rel="noopener noreferrer"
                      target="_blank"
                    >
                      <span className="material-symbols-outlined text-[18px]">verified</span>
                      {String(item.evidence_label) || t.evidence}
                    </a>
                  ) : null}
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      ) : null}

      <Partners className={PAGE_BG} />

      {/* CTA */}
      <section className={`${PAGE_BG} pb-20`}>
        <div className={WRAP}>
          <div className="flex flex-col items-start justify-between gap-8 rounded-lg bg-accent px-8 py-12 text-white md:flex-row md:items-center md:px-12">
            <div className="max-w-[520px]">
              <h2 className="text-3xl font-extrabold md:text-4xl">{tr("Be part of the healing", "Ka qayb noqo bogsiinta")}</h2>
              <p className="mt-3 text-white/85">
                {tr("Explore our programs, read stories from the field, or support our work.", "Sahami barnaamijyadayada, akhri sheekooyin goobta laga soo qaaday, ama taageer shaqadayada.")}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                className="inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-bold text-white transition-colors hover:bg-primary/85"
                href="/programs"
              >
                {tr("Our Programs", "Barnaamijyadayada")}
              </Link>
              <Link
                className="inline-flex h-11 items-center rounded-md border border-white/60 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
                href="/donate"
              >
                {t.donate}
              </Link>
              <Link
                className="inline-flex h-11 items-center rounded-md border border-white/60 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10"
                href="/governance"
              >
                {t.governance}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
