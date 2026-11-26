import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionTitle from "@/components/SectionTitle";
import SubscribeSection from "@/components/SubscribeSection";
import Counter from "@/components/Counter";
import HeroSlider from "@/components/HeroSlider";
import SiteImage from "@/components/SiteImage";
import Link from "next/link";
import Partners from "@/components/Partners";
import PostCover from "@/components/PostCover";
import Reveal from "@/components/Reveal";
import { formatBlogDate, getPublishedBlogPosts } from "@/lib/blogs";
import { listPublicContent } from "@/lib/content";
import { DEFAULT_PROGRAMS } from "@/lib/program-data";
import { getDictionary, getLang, localized, pick, type Lang } from "@/lib/i18n";
import { getSiteSettings, siteImage } from "@/lib/site";
import { heroSlides } from "@/lib/site-config";

export const dynamic = "force-dynamic";

const WRAP = "mx-auto w-full max-w-(--public-shell-width) px-4 sm:px-8 lg:px-12";
const PAGE_BG ="bg-[#f3f6f5] dark:bg-background-dark";

const projectHighlights = [
  { title: "Breaking the Cycle in Jowhar" },
  { title: "Integrating Mental Health into Protection Services" },
  { title: "National Digital Mental Health Dialogue Series", period: "2023–2025" },
];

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

type StoryPost = Awaited<ReturnType<typeof getPublishedBlogPosts>>[number];

function StoryMeta({ post, lang }: { post: StoryPost; lang: Lang }) {
  return (
    <p className="text-xs font-semibold">
      <span className="text-accent">{post.category?.name ?? pick(lang, "Uncategorized", "Aan la qaybin")}</span>
      <span className="text-slate-400"> · {formatBlogDate(post.published_at ?? post.created_at, lang)}</span>
    </p>
  );
}

export default async function Home() {
  const [lang, recent, settings, publicTestimonials, projects] = await Promise.all([
    getLang(),
    getPublishedBlogPosts(12),
    getSiteSettings(),
    listPublicContent("testimonials"),
    listPublicContent("projects"),
  ]);
  const posts = [...recent.filter((post) => post.featured), ...recent.filter((post) => !post.featured)].slice(0, 3);
  const [featured, ...others] = posts;

  const t = getDictionary(lang);
  const testimonials = publicTestimonials.slice(0, 3);
  const highlights = projectHighlights.flatMap((highlight) => {
    const project = projects.find(({ title }) => title === highlight.title);
    return project ? [{ ...highlight, project }] : [];
  });
  const projectDate = new Intl.DateTimeFormat(lang === "so" ? "so-SO" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });

  const tr = (en: string, so: string) => pick(lang, en, so);
  const stats = [
    { value: 8, suffix: "", label: tr("Cities reached", "Magaalooyinka la gaaray") },
    { value: 460, suffix: "+", label: tr("People trained or convened, 2025–2026", "Dadka la tababaray ama la isu keenay, 2025–2026") },
    { value: 100_000, suffix: "+", label: tr("Estimated online dialogue reach, 2023–2025", "Qiyaasta gaarsiinta wadahadallada online-ka, 2023–2025") },
    { value: 57_000, suffix: "+", label: tr("Public video views as of 11 November 2026", "Daawashada fiidiyowyada ilaa 11 Nofeembar 2026") },
  ];

  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      {/* Hero */}
      <section>
        <div className="relative isolate flex min-h-[460px] items-center overflow-hidden bg-primary sm:min-h-[500px] lg:min-h-[560px]">
          <HeroSlider
            images={heroSlides(settings)}
          />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-slate-950/65" />

          <div className={`${WRAP} py-14 lg:py-16`}>
            <div className="mx-auto max-w-[780px]">
              <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-[4rem] [text-wrap:balance]">
                {tr("Mental health and peacebuilding in Somalia", "Caafimaadka maskaxda iyo nabad-dhisidda Soomaaliya")}
              </h1>
              <p className="mt-6 max-w-[600px] text-lg leading-relaxed text-white/85">
                {tr(
                  "Brain Story Organization (BSO) is a Somali-led, woman-led organisation working to make mental health and psychosocial support a right for every Somali.",
                  "Brain Story Organization (BSO) waa urur Soomaaliyeed oo haweeney hoggaamiso, kana shaqeeya in caafimaadka maskaxda iyo taageerada nafsi-bulsho ay noqdaan xuquuq qof kasta oo Soomaali ah.",
                )}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  className="inline-flex h-12 items-center rounded-md bg-accent px-7 text-sm font-bold text-white transition-all hover:brightness-110"
                  href="/contact"
                >
                  {tr("Partner with BSO", "La shaqee BSO")}
                </Link>
                <Link
                  className="inline-flex h-12 items-center rounded-md border border-white/40 bg-white/5 px-7 text-sm font-bold text-white transition-colors hover:bg-white/15"
                  href="/programs"
                >
                  {tr("Explore Programs", "Eeg Barnaamijyada")}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Numbers */}
        <div className={`${PAGE_BG}`}>
         <div className={WRAP}>
          <dl className="grid grid-cols-2 border-t border-primary/15 sm:grid-cols-4 dark:border-white/15">
            {stats.map((stat, index) => (
              <div
                key={stat.label}
                className={`border-primary/15 px-4 py-6 sm:px-6 dark:border-white/15 ${index % 2 === 1 ? "border-l" : ""} ${index === 2 ? "sm:border-l" : ""} ${index >= 2 ? "border-t sm:border-t-0" : ""}`}
              >
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</dt>
                <dd className="mt-1 text-3xl font-extrabold sm:text-4xl">
                  <Counter suffix={stat.suffix} value={stat.value} />
                </dd>
              </div>
            ))}
          </dl>
         </div>
        </div>
      </section>

      {/* What we do */}
      <section className="bg-white py-20 dark:bg-background-dark/60 md:py-24">
        <Reveal className={`${WRAP} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <SectionTitle eyebrow={tr("What we do", "Waxa aan qabanno")} size="md" title={tr("Five programme pillars", "Shanta tiir ee barnaamijyada")} />
            <p className="mt-4 max-w-[380px] leading-relaxed text-slate-600 dark:text-slate-300">
              {tr(
                "We address the psychological and social needs of our community through specialized interventions that restore dignity and hope.",
                "Waxaan ka jawaabnaa baahiyaha nafsiga ah iyo kuwa bulsho ee bulshadayada annagoo adeegsanayna waxqabadyo gaar ah oo soo celiya sharafta iyo rajada.",
              )}
            </p>
            <Link
              className="mt-6 inline-block text-sm font-bold text-accent underline underline-offset-4 hover:brightness-90"
              href="/programs"
            >
              {tr("Our Programs", "Barnaamijyadayada")}
            </Link>
          </div>
          <ul className="lg:col-span-7">
            {DEFAULT_PROGRAMS.map((pillar, index) => (
              <li
                key={pillar.title}
                className={`flex gap-5 py-7 ${index > 0 ? "border-t border-neutral-soft dark:border-slate-700" : ""} ${
                  index === 0 ? "pt-0" : ""
                }`}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                  <span className="material-symbols-outlined text-[22px]">{pillar.icon}</span>
                </span>
                <div>
                  <h3 className="text-lg font-bold">{localized(pillar, "title", lang)}</h3>
                  <p className="mt-1.5 max-w-[520px] text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {localized(pillar, "description", lang)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* Who we serve */}
      <section className="bg-primary py-16 text-white md:py-20">
        <Reveal className={`${WRAP} grid items-center gap-12 lg:grid-cols-12`}>
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg lg:col-span-5 lg:aspect-[5/5]">
            <SiteImage
              alt="Community meeting"
              className="object-cover"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              src={siteImage(settings, "home_serve_image")}
            />
          </div>
          <div className="lg:col-span-7">
            <SectionTitle eyebrow={tr("Who we serve", "Cidda aan u adeegno")} light size="md" title={tr("Empowering Every Member of Our Community", "Awood-siinta Xubin kasta oo Bulshadayada ka mid ah")} />
            <p className="mt-4 max-w-[520px] leading-relaxed text-slate-300">
              {tr(
                "BSO provides specialized, culturally-sensitive care to the most vulnerable groups across Somalia, ensuring no one is left behind in the journey towards mental wellness.",
                "BSO waxay siisaa daryeel gaar ah oo la jaanqaadaya dhaqanka kooxaha ugu nugul Soomaaliya oo dhan, iyadoo hubinaysa in qofna ka dhicin safarka caafimaadka maskaxda.",
              )}
            </p>
            <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
              {groups.map((group) => (
                <li key={group.en} className="flex items-center gap-3 border-b border-white/10 py-3.5">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent text-white">
                    <svg aria-hidden="true" className="h-3 w-3" fill="none" viewBox="0 0 12 12">
                      <path
                        d="M2.6 6.4l2.1 2.1 4.7-4.9"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.7"
                      />
                    </svg>
                  </span>
                  <span className="text-sm font-medium">{tr(group.en, group.so)}</span>
                </li>
              ))}
            </ul>
            <Link
              className="mt-8 inline-flex h-11 items-center rounded-md bg-accent px-6 text-sm font-bold text-white transition-all hover:brightness-110"
              href="/impact"
            >
              {tr("View detailed program impact", "Arag saameynta barnaamijyada oo faahfaahsan")}
            </Link>
          </div>
        </Reveal>
      </section>

      {highlights.length > 0 ? (
        <section aria-labelledby="project-highlights" className="bg-[#f3f6f5] py-14 dark:bg-background-dark md:py-20">
          <div className={WRAP}>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="text-3xl font-extrabold md:text-4xl" id="project-highlights">
                {tr("Work in the community", "Shaqada aan bulshada ka qabanno")}
              </h2>
              <Link className="text-sm font-bold text-accent underline underline-offset-4" href="/projects">
                {tr("All projects", "Dhammaan mashaariicda")}
              </Link>
            </div>
            <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
              {highlights.map(({ project, period }) => {
                const date = Date.parse(String(project.start_date || project.end_date));
                const displayDate = Number.isFinite(date) ? projectDate.format(date) : period;

                return (
                  <li className="min-w-0 overflow-hidden rounded-lg border border-neutral-soft bg-white dark:border-slate-700 dark:bg-slate-900" key={project.id}>
                    <div className="relative aspect-[2/1] overflow-hidden">
                      <PostCover imageUrl={String(project.image_url).trim() || null} title="" />
                    </div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold leading-snug">
                        <Link className="underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" href={`/projects/${encodeURIComponent(project.id)}`}>
                          {localized(project, "title", lang)}
                        </Link>
                      </h3>
                      {displayDate ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{displayDate}</p> : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {/* Latest articles */}
      <section className={`${PAGE_BG} py-20 md:py-24`}>
        <Reveal className={WRAP}>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <SectionTitle size="md" title={t.latestArticles}>
              {tr(
                "Stories, field reports, and mental health insights from our team.",
                "Sheekooyin, warbixinno goobta laga qaaday, iyo aragtiyo caafimaadka maskaxda ah oo ka timid kooxdayada.",
              )}
            </SectionTitle>
            <Link className="text-sm font-bold text-accent hover:underline" href="/articles">
              {tr("All articles", "Dhammaan maqaallada")}
            </Link>
          </div>

          {featured ? (
            <div className="grid gap-10 lg:grid-cols-12">
              <Link
                className={`group block ${others.length > 0 ? "lg:col-span-7" : "lg:col-span-12"}`}
                href={`/articles/${featured.slug}`}
              >
                <div
                  className={`relative overflow-hidden rounded-lg bg-slate-200 ${
                    others.length > 0 ? "aspect-[16/10]" : "aspect-[21/9]"
                  }`}
                >
                  <PostCover imageUrl={featured.image_url} title={featured.title} />
                </div>
                <div className="mt-5">
                  <StoryMeta lang={lang} post={featured} />
                  <h3 className="mt-2 max-w-[640px] text-2xl font-extrabold leading-snug transition-colors group-hover:text-accent md:text-3xl">
                    {featured.title}
                  </h3>
                  <p className="mt-3 line-clamp-2 max-w-[640px] text-slate-600 dark:text-slate-300">
                    {featured.small_description}
                  </p>
                </div>
              </Link>

              {others.length > 0 ? (
                <div className="flex flex-col gap-8 lg:col-span-5">
                  {others.map((post) => (
                    <Link key={post.id} className="group flex gap-5" href={`/articles/${post.slug}`}>
                      <div className="relative aspect-[4/3] w-36 shrink-0 overflow-hidden rounded-xl bg-slate-200 sm:w-44">
                        <PostCover imageUrl={post.image_url} title={post.title} />
                      </div>
                      <div className="min-w-0">
                        <StoryMeta lang={lang} post={post} />
                        <h3 className="mt-1.5 text-lg font-bold leading-snug transition-colors group-hover:text-accent">
                          {post.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                          {post.small_description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-primary/25 p-10 text-center text-slate-500">
              {tr("No stories have been published yet. Check back soon.", "Wali sheeko lama daabicin. Dib u soo eeg dhawaan.")}
            </p>
          )}
        </Reveal>
      </section>

      {/* Testimonials (only approved ones with consent) */}
      {testimonials.length > 0 ? (
        <section className="bg-white py-20 dark:bg-background-dark/60 md:py-24">
          <Reveal className={WRAP}>
            <SectionTitle className="mb-10" size="md" title={t.testimonials} />
            <div className="grid gap-5 md:grid-cols-3">
              {testimonials.map((item) => (
                <figure
                  key={item.id}
                  className="flex flex-col justify-between gap-8 rounded-lg border border-neutral-soft bg-white p-7 dark:border-slate-700 dark:bg-slate-900"
                >
                  <blockquote className="font-medium leading-relaxed text-primary dark:text-slate-100">
                    &ldquo;{localized(item, "quote", lang)}&rdquo;
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    {item.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt={String(item.name)} className="h-9 w-9 rounded-full object-cover" src={String(item.photo_url)} />
                    ) : (
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-xs font-bold text-white">
                        {String(item.name).slice(0, 1).toUpperCase()}
                      </span>
                    )}
                    <span className="text-sm">
                      <span className="block font-bold">{String(item.name)}</span>
                      {item.role ? <span className="block text-slate-500">{String(item.role)}</span> : null}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
        </section>
      ) : null}

      <Partners className={PAGE_BG} />

      <SubscribeSection />

      {/* Call to action */}
      <section className={`${PAGE_BG} pb-20`}>
        <div className={WRAP}>
          <div className="flex flex-col items-start justify-between gap-8 rounded-lg bg-accent px-8 py-12 text-white md:flex-row md:items-center md:px-14 md:py-14">
            <div className="max-w-[560px]">
              <h2 className="text-3xl font-extrabold leading-tight md:text-4xl">
                {tr("Support mental health in Somalia", "Taageer caafimaadka maskaxda ee Soomaaliya")}
              </h2>
              <p className="mt-3 text-white/85">
                {tr(
                  "Partner with us to bring mental health and psychosocial support to Somali communities.",
                  "Nala shaqee si aan taageerada caafimaadka maskaxda iyo taageerada nafsi-bulsho u gaarsiinno bulshooyinka Soomaaliyeed.",
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                className="inline-flex h-12 items-center rounded-md bg-primary px-7 text-sm font-bold text-white transition-colors hover:bg-primary/85"
                href="/contact"
              >
                {tr("Get in Touch", "Nala soo xiriir")}
              </Link>
              <Link
                className="inline-flex h-12 items-center rounded-md border border-white/60 px-7 text-sm font-bold text-white transition-colors hover:bg-white/10"
                href="/impact"
              >
                {tr("View Impact Reports", "Arag Warbixinnada Saameynta")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
