import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PostCover from "@/components/PostCover";
import RelatedContent from "@/components/RelatedContent";
import { getPublicProject, listPublicContent } from "@/lib/content";
import { getDictionary, getLang, localized, paragraphs, pick } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type ProjectPageProps = {
  params: Promise<{ id: string }>;
};

const findProject = cache(getPublicProject);

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { id } = await params;
  const project = await findProject(id);
  if (!project) return { title: "Project | Brain Story Organization" };

  const lang = await getLang();
  return {
    title: `${localized(project, "title", lang)} | Brain Story Organization`,
    description: paragraphs(localized(project, "description", lang))[0],
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;
  const project = await findProject(id);
  if (!project) notFound();

  const [lang, projects] = await Promise.all([getLang(), listPublicContent("projects")]);
  const t = getDictionary(lang);
  const otherProjects = projects.filter((item) => item.id !== project.id).slice(0, 3);
  const title = localized(project, "title", lang);
  const description = paragraphs(localized(project, "description", lang));
  const report = paragraphs(localized(project, "report", lang));
  const image = String(project.image_url).trim();
  const formatter = new Intl.DateTimeFormat(lang === "so" ? "so-SO" : "en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const dates = [project.start_date, project.end_date]
    .map((value) => Date.parse(String(value)))
    .filter(Number.isFinite);
  const period = [...new Set(dates)].map((date) => formatter.format(date)).join(" – ");
  const details = [
    { label: pick(lang, "Status", "Xaaladda"), value: project.status === "ongoing" ? pick(lang, "Ongoing", "Socda") : pick(lang, "Completed", "Dhammaaday") },
    { label: pick(lang, "Location", "Goobta"), value: String(project.location) },
    { label: pick(lang, "Dates", "Taariikhda"), value: period },
  ].filter(({ value }) => value);

  return (
    <main className="flex min-h-screen flex-col bg-background-light text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      <article className="w-full flex-1 px-4 py-12 sm:px-8 md:py-16 lg:px-12">
        <div className="mx-auto flex max-w-[860px] flex-col gap-8">
          <Link className="inline-flex w-fit items-center gap-2 text-sm font-bold text-accent hover:underline" href="/projects">
            <span aria-hidden="true" className="material-symbols-outlined text-[18px]">arrow_back</span>
            {t.projects}
          </Link>
          <h1 className="text-balance text-4xl font-extrabold leading-tight md:text-5xl">{title}</h1>

          <dl className="flex flex-wrap gap-x-10 gap-y-5 border-y border-neutral-soft py-5 dark:border-slate-700">
            {details.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-sm text-slate-600 dark:text-slate-400">{label}</dt>
                <dd className="mt-1 font-semibold">{value}</dd>
              </div>
            ))}
          </dl>

          {image ? (
            <div className="relative aspect-video overflow-hidden rounded-lg">
              <PostCover imageUrl={image} title={title} />
            </div>
          ) : null}

          <div className="flex flex-col gap-5 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            {(report.length > 0 ? description.slice(0, 1) : description).map((paragraph, index) => (
              <p className="whitespace-pre-line" key={index}>{paragraph}</p>
            ))}
          </div>

          {report.length > 0 ? (
            <section aria-labelledby="project-report" className="border-t border-neutral-soft pt-8 dark:border-slate-700">
              <h2 className="text-2xl font-extrabold" id="project-report">
                {pick(lang, "Project report", "Warbixinta mashruuca")}
              </h2>
              <div className="mt-5 space-y-4 leading-relaxed text-slate-700 dark:text-slate-300">
                {report.map((block, index) => {
                  const heading = block.match(/^## ([^\n]+)$/)?.[1];
                  return heading ? (
                    <h3 className="pt-3 text-xl font-bold text-primary dark:text-white" key={index}>{heading}</h3>
                  ) : (
                    <p className="whitespace-pre-line" key={index}>{block}</p>
                  );
                })}
              </div>
            </section>
          ) : null}

        </div>
      </article>

      <RelatedContent
        title={pick(lang, "More projects", "Mashaariic kale")}
        items={otherProjects.map((item) => {
          const date = Date.parse(String(item.start_date || item.end_date));
          return {
            href: `/projects/${encodeURIComponent(item.id)}`,
            title: localized(item, "title", lang),
            image: String(item.image_url),
            meta: Number.isFinite(date) ? formatter.format(date) : String(item.location),
          };
        })}
      />
      <Footer />
    </main>
  );
}
