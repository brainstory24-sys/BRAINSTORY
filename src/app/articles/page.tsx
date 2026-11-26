import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionTitle from "@/components/SectionTitle";
import SubscribeSection from "@/components/SubscribeSection";
import PageHero from "@/components/PageHero";
import PostCover from "@/components/PostCover";
import Reveal from "@/components/Reveal";
import { formatBlogDate, getPublishedBlogPosts } from "@/lib/blogs";
import { getDictionary, getLang, pick } from "@/lib/i18n";
import { BLOG_AUTHOR } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Latest Articles | Brain Story Organization",
};

type ReportsPageProps = {
  searchParams?: Promise<{
    page?: string | string[];
    category?: string | string[];
    q?: string | string[];
  }>;
};

const POSTS_PER_PAGE = 6;

/** Rough reading time, derived from the text nodes in the editor JSON. */
function readTime(content: string): number {
  const text = Array.from(content.matchAll(/"text":"((?:[^"\\]|\\.)*)"/g))
    .map((match) => match[1])
    .join(" ");
  const words = (text || content).trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const lang = await getLang();
  const t = getDictionary(lang);
  const tr = (en: string, so: string) => pick(lang, en, so);
  const minRead = (n: number) => (lang === "so" ? `${n} daqiiqo oo akhris` : `${n} min read`);
  const resolvedSearchParams = (await searchParams) ?? {};
  const rawPage = Array.isArray(resolvedSearchParams.page)
    ? resolvedSearchParams.page[0]
    : resolvedSearchParams.page;
  const rawCategory = Array.isArray(resolvedSearchParams.category)
    ? resolvedSearchParams.category[0]
    : resolvedSearchParams.category;
  const selectedCategory = rawCategory?.trim() || "";
  const rawQuery = Array.isArray(resolvedSearchParams.q)
    ? resolvedSearchParams.q[0]
    : resolvedSearchParams.q;
  const searchQuery = rawQuery?.trim() || "";
  const parsedPage = Number.parseInt(rawPage ?? "1", 10);
  const requestedPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const posts = await getPublishedBlogPosts(120);
  const sortedPosts = [...posts].sort((a, b) => {
    const dateA = new Date(a.published_at ?? a.created_at).getTime();
    const dateB = new Date(b.published_at ?? b.created_at).getTime();

    return dateB - dateA;
  });
  // An editor-marked featured article leads the page; otherwise the newest one does.
  const featuredPost = sortedPosts.find((post) => post.featured) ?? sortedPosts[0];
  const latestPosts = sortedPosts.filter((post) => post.id !== featuredPost?.id);
  const filteredPosts = latestPosts.filter((post) => {
    if (selectedCategory && post.category?.name !== selectedCategory) return false;
    if (!searchQuery) return true;
    const haystack = `${post.title} ${post.small_description}`.toLowerCase();
    return haystack.includes(searchQuery.toLowerCase());
  });
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const currentPage = Math.min(requestedPage, totalPages);
  const startIndex = (currentPage - 1) * POSTS_PER_PAGE;
  const paginatedPosts = filteredPosts.slice(startIndex, startIndex + POSTS_PER_PAGE);
  const categories = Array.from(
    new Set(posts.map((post) => post.category?.name).filter(Boolean)),
  ) as string[];
  const buildReportsHref = (pageNumber: number, categoryName?: string) => {
    const params = new URLSearchParams();
    const category = categoryName?.trim();

    if (searchQuery) {
      params.set("q", searchQuery);
    }

    if (category) {
      params.set("category", category);
    }

    if (pageNumber > 1) {
      params.set("page", String(pageNumber));
    }

    const query = params.toString();
    return `/articles${query ? `?${query}` : ""}#latest-articles`;
  };

  const chipClass = (active: boolean) =>
    `rounded-md px-4 py-1.5 text-sm font-semibold transition-colors ${
      active
        ? "bg-primary text-white dark:bg-white dark:text-primary"
        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-white/10 dark:text-slate-300"
    }`;

  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      <PageHero
        aside={
          <form action="/articles#latest-articles" className="relative ml-auto w-full max-w-[320px]" method="get">
            {selectedCategory ? <input name="category" type="hidden" value={selectedCategory} /> : null}
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-[20px] text-slate-400">
              search
            </span>
            <input
              className="h-11 w-full rounded-md bg-white pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 dark:bg-slate-800"
              defaultValue={searchQuery}
              name="q"
              placeholder={tr("Search articles...", "Raadi maqaallada...")}
              type="search"
            />
          </form>
        }
        crumb="Articles"
        subtitle={tr(
          "Stories, field reports, and mental health insights from the Brain Story Organization team.",
          "Sheekooyin, warbixinno goobta laga qaaday, iyo aragtiyo caafimaadka maskaxda ah oo ka timid kooxda Brain Story Organization.",
        )}
        title={t.latestArticles}
      />

      {/* Featured */}
      {featuredPost ? (
        <section className="w-full bg-[#f3f6f5] px-4 pb-16 dark:bg-background-dark sm:px-8 lg:px-12">
          <Link
            className="group mx-auto grid max-w-(--public-shell-width) overflow-hidden rounded-lg border border-neutral-soft dark:border-slate-700 lg:grid-cols-2"
            href={`/articles/${featuredPost.slug}`}
          >
            <div className="relative aspect-[16/10] w-full min-w-0 self-stretch overflow-hidden bg-slate-200 lg:min-h-80">
              <PostCover imageUrl={featuredPost.image_url} title={featuredPost.title} />
            </div>
            <div className="min-w-0 self-center p-5 sm:p-8 lg:p-10">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="rounded-md bg-accent px-3 py-1 font-bold text-white">
                  {featuredPost.featured ? tr("Featured", "La soo bandhigay") : tr("Latest", "Ugu dambeeyay")}
                </span>
                <span className="text-slate-500">
                  {formatBlogDate(featuredPost.published_at ?? featuredPost.created_at, lang)} ·{" "}
                  {minRead(readTime(featuredPost.content))}
                </span>
              </div>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight transition-colors group-hover:text-accent md:text-4xl">
                {featuredPost.title}
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
                {featuredPost.small_description}
              </p>
              <p className="mt-5 text-sm font-bold">{BLOG_AUTHOR}</p>
            </div>
          </Link>
        </section>
      ) : (
        <section className="w-full bg-[#f3f6f5] px-4 pb-16 dark:bg-background-dark sm:px-8 lg:px-12">
          <p className="mx-auto max-w-(--public-shell-width) rounded-lg border border-dashed border-primary/25 p-10 text-center text-slate-500">
            {tr("No published blog posts yet. Create your first post in the admin dashboard.", "Wali maqaal lama daabicin. Samee maqaalkaaga ugu horreeya dashboard-ka.")}
          </p>
        </section>
      )}

      {/* All articles */}
      <section className="w-full px-4 py-16 sm:px-8 lg:px-12" id="latest-articles">
        <div className="mx-auto max-w-(--public-shell-width)">
          <SectionTitle size="md" title={t.latestArticles} />
          <div className="mt-5 flex flex-wrap gap-2">
            <Link className={chipClass(!selectedCategory)} href={buildReportsHref(1)}>
              {tr("All", "Dhammaan")}
            </Link>
            {categories.map((category) => (
              <Link
                key={category}
                className={chipClass(selectedCategory === category)}
                href={buildReportsHref(1, category)}
              >
                {category}
              </Link>
            ))}
          </div>

          {filteredPosts.length > 0 ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
              {paginatedPosts.map((post) => (
                <Reveal key={post.id}>
                  <Link className="group flex h-full flex-col overflow-hidden rounded-lg border border-neutral-soft pb-5 dark:border-slate-700" href={`/articles/${post.slug}`}>
                    <div className="relative aspect-[16/9] overflow-hidden bg-slate-200">
                      <PostCover imageUrl={post.image_url} title={post.title} />
                    </div>
                    <p className="mt-4 px-5 text-xs font-semibold">
                      <span className="text-accent">{post.category?.name ?? tr("Uncategorized", "Aan la qaybin")}</span>
                      <span className="text-slate-400">
                        {" "}
                        {formatBlogDate(post.published_at ?? post.created_at, lang)} · {minRead(readTime(post.content))}
                      </span>
                    </p>
                    <h3 className="mt-1.5 px-5 text-lg font-bold leading-snug transition-colors group-hover:text-accent">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 px-5 text-sm text-slate-600 dark:text-slate-300">
                      {post.small_description}
                    </p>
                  </Link>
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 flex flex-col items-center gap-3 rounded-lg bg-[#e6f0ed] p-12 text-center text-slate-600 dark:bg-white/5 dark:text-slate-300">
              <span className="material-symbols-outlined text-4xl text-accent">search_off</span>
              <p>
                {searchQuery || selectedCategory
                  ? tr("No articles match your search or filter.", "Wax maqaal ah looma helin raadintaada ama shaandhayntaada.")
                  : tr("No additional articles yet.", "Wali maqaallo kale ma jiraan.")}
              </p>
              {searchQuery || selectedCategory ? (
                <Link className="font-bold text-accent hover:underline" href="/articles#latest-articles">
                  {tr("Clear filters", "Tirtir shaandhaynta")}
                </Link>
              ) : null}
            </div>
          )}

          {totalPages > 1 ? (
            <nav aria-label={tr("Pagination", "Bogagga")} className="mt-14 flex flex-col items-center gap-4">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Link
                  aria-disabled={currentPage <= 1}
                  className={`inline-flex h-11 items-center gap-1 rounded-full border px-4 text-sm font-bold transition-all ${
                    currentPage <= 1
                      ? "pointer-events-none border-neutral-soft text-slate-300 dark:border-slate-700 dark:text-slate-600"
                      : "border-neutral-soft text-primary hover:border-accent hover:text-accent dark:border-slate-700 dark:text-white"
                  }`}
                  href={currentPage > 1 ? buildReportsHref(currentPage - 1, selectedCategory) : "#"}
                >
                  <span className="material-symbols-outlined text-[20px]">arrow_back</span>
                  <span className="hidden sm:inline">{tr("Previous", "Hore")}</span>
                </Link>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
                  <Link
                    key={pageNumber}
                    aria-current={pageNumber === currentPage ? "page" : undefined}
                    className={`grid h-11 w-11 place-items-center rounded-full text-sm font-bold transition-all ${
                      pageNumber === currentPage
                        ? "bg-accent text-white"
                        : "border border-neutral-soft text-slate-600 hover:border-accent hover:text-accent dark:border-slate-700 dark:text-slate-300"
                    }`}
                    href={buildReportsHref(pageNumber, selectedCategory)}
                  >
                    {pageNumber}
                  </Link>
                ))}

                <Link
                  aria-disabled={currentPage >= totalPages}
                  className={`inline-flex h-11 items-center gap-1 rounded-full border px-4 text-sm font-bold transition-all ${
                    currentPage >= totalPages
                      ? "pointer-events-none border-neutral-soft text-slate-300 dark:border-slate-700 dark:text-slate-600"
                      : "border-neutral-soft text-primary hover:border-accent hover:text-accent dark:border-slate-700 dark:text-white"
                  }`}
                  href={currentPage < totalPages ? buildReportsHref(currentPage + 1, selectedCategory) : "#"}
                >
                  <span className="hidden sm:inline">{tr("Next", "Xiga")}</span>
                  <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
                </Link>
              </div>
              <p className="text-xs text-slate-500">
                {tr("Page", "Bogga")} {currentPage} {tr("of", "ee")} {totalPages}
              </p>
            </nav>
          ) : null}
        </div>
      </section>

      <SubscribeSection className="bg-[#f3f6f5] dark:bg-background-dark" />

      <Footer />
    </main>
  );
}
