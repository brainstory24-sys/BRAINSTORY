import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionTitle from "@/components/SectionTitle";
import ComingSoon from "@/components/ComingSoon";
import FeaturedPageIntro from "@/components/FeaturedPageIntro";
import PostCover from "@/components/PostCover";
import Reveal from "@/components/Reveal";
import { listPublicContent } from "@/lib/content";
import type { ContentItem } from "@/lib/content-config";
import { getDictionary, getLang, localized, pick, type Lang } from "@/lib/i18n";
import { getSiteSettings, siteImage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects | Brain Story Organization",
};

export const dynamic = "force-dynamic";

const PAD = "px-4 sm:px-8 lg:px-12";

function formatMonth(value: string, lang: Lang): string {
  const date = Date.parse(value);
  if (!Number.isFinite(date)) return "";
  return new Intl.DateTimeFormat(lang === "so" ? "so-SO" : "en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function ProjectCard({ project, lang }: { project: ContentItem; lang: Lang }) {
  const start = formatMonth(String(project.start_date), lang);
  const end = formatMonth(String(project.end_date), lang);
  const period = [...new Set([start, end].filter(Boolean))].join(pick(lang, " to ", " ilaa "));
  const ongoing = project.status === "ongoing";
  const title = localized(project, "title", lang);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-lg border border-neutral-soft bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="relative aspect-[16/9] overflow-hidden">
        <PostCover imageUrl={String(project.image_url) || null} title={title} />
        <span
          className={`absolute left-4 top-4 rounded-md px-3 py-1 text-xs font-bold ${
            ongoing ? "bg-accent text-white" : "bg-white text-primary"
          }`}
        >
          {ongoing ? pick(lang, "Ongoing", "Socda") : pick(lang, "Completed", "Dhammaaday")}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="text-xl font-bold leading-snug">
          <Link
            className="rounded-sm transition-colors hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            href={`/projects/${encodeURIComponent(project.id)}`}
          >
            {title}
          </Link>
        </h3>
        {period || project.location ? (
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            {period ? (
              <span className="inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                {period}
              </span>
            ) : null}
            {project.location ? (
              <span className="inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">location_on</span>
                {String(project.location)}
              </span>
            ) : null}
          </p>
        ) : null}
        <p className="line-clamp-3 leading-relaxed text-slate-600 dark:text-slate-400">
          {localized(project, "description", lang)}
        </p>
      </div>
    </article>
  );
}

export default async function ProjectsPage() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const projects = await listPublicContent("projects");
  const settings = await getSiteSettings();
  const featured = projects[0];
  const remaining = projects.filter((project) => project.id !== featured?.id);
  const current = remaining.filter((project) => project.status === "ongoing");
  const completed = remaining.filter((project) => project.status === "completed");

  return (
    <main className="bg-background-light dark:bg-background-dark text-primary dark:text-slate-100 min-h-screen flex flex-col">
      <Header />

      <FeaturedPageIntro
        image={String(featured?.image_url || siteImage(settings, "projects_image"))}
        imageAlt={featured?.image_url ? localized(featured, "title", lang) : ""}
        subtitle={pick(lang, "From our base in Mogadishu, BSO has delivered programmes in eight cities: Mogadishu, Jowhar, Baidoa, Kismayo, Galkayo, Guri'el, Adado and Dhuusamareb.", "BSO oo fadhigeedu yahay Muqdisho waxay barnaamijyo ka fulisay siddeed magaalo oo kala ah Muqdisho, Jowhar, Baydhabo, Kismaayo, Gaalkacyo, Guriceel, Cadaado iyo Dhuusamareeb.")}
        title={t.projects}
      >
        {featured ? (
          <>
            <p className="mb-3 text-sm font-semibold text-accent">
              {[featured.status === "ongoing" ? t.current : t.completed, String(featured.location)].filter(Boolean).join(" · ")}
            </p>
            <h2>
              <Link className="hover:text-accent hover:underline" href={`/projects/${encodeURIComponent(featured.id)}`}>
                {localized(featured, "title", lang)}
              </Link>
            </h2>
            <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
              {localized(featured, "description", lang)}
            </p>
          </>
        ) : <ComingSoon icon="work" message={t.comingSoon} />}
      </FeaturedPageIntro>

      {remaining.length > 0 ? (
        <section className={`w-full ${PAD} py-20 md:py-24`}>
          <div className="mx-auto flex max-w-(--public-shell-width) flex-col gap-16">
            {[
              { title: t.current, items: current },
              { title: t.completed, items: completed },
            ]
              .filter((group) => group.items.length > 0)
              .map((group) => (
                <div key={group.title}>
                  <SectionTitle className="mb-8" size="md" title={group.title} />
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
                    {group.items.map((project) => (
                <Reveal key={project.id}>
                        <ProjectCard lang={lang} project={project} />
                      </Reveal>
                    ))}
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
