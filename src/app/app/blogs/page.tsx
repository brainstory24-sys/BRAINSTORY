import type { Metadata } from "next";
import Link from "next/link";
import DeleteBlogForm from "@/components/blogs/DeleteBlogForm";
import { requireAuthorOrAdminProfile } from "@/lib/auth";
import { BLOG_AUTHOR } from "@/lib/site-config";
import { deleteBlogAction, toggleFeaturedAction, toggleStatusAction } from "@/app/blogs/actions";
import {
  getAdminBlogsPage,
  getBlogCategories,
  type AdminBlogFilters,
} from "@/lib/blogs";

export const metadata: Metadata = {
  title: "Blog Posts | Brainstory",
};

export const dynamic = "force-dynamic";

type BlogsPageProps = {
  searchParams: Promise<{
    page?: string;
    size?: string;
    id?: string;
    q?: string;
    status?: string;
    category?: string;
    sort?: string;
    dir?: string;
  }>;
};

const PAGE_SIZES = [20, 100, 500, 2500];
const SORTS = [
  { value: "created_at", label: "Created On" },
  { value: "updated_at", label: "Last Updated On" },
  { value: "title", label: "Title" },
] as const;

const filterInput =
  "h-10 min-w-0 rounded-lg bg-slate-100 px-3 text-sm placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-accent/40 dark:bg-slate-800 dark:focus:bg-slate-900";

/** Short age like Frappe shows: 5 m, 3 h, 2 d, 4 w, 8 M, 1 y. */
function age(value: string): string {
  const seconds = Math.max(0, (Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return "now";
  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.floor(minutes)} m`;
  const hours = minutes / 60;
  if (hours < 24) return `${Math.floor(hours)} h`;
  const days = hours / 24;
  if (days < 7) return `${Math.floor(days)} d`;
  if (days < 30) return `${Math.floor(days / 7)} w`;
  if (days < 365) return `${Math.floor(days / 30)} M`;
  return `${Math.floor(days / 365)} y`;
}

export default async function AppBlogsPage({ searchParams }: BlogsPageProps) {
  const profile = await requireAuthorOrAdminProfile();
  const isAdmin = ["admin", "super_admin"].includes(profile.role);
  const params = await searchParams;

  const requestedSize = Number(params.size);
  const pageSize = PAGE_SIZES.includes(requestedSize) ? requestedSize : PAGE_SIZES[0];
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const sort = SORTS.find((item) => item.value === params.sort)?.value ?? "created_at";
  const dir = params.dir === "asc" ? "asc" : "desc";

  const filters: AdminBlogFilters = {
    q: params.q,
    slug: params.id,
    status: params.status === "draft" || params.status === "published" ? params.status : undefined,
    categoryId: params.category || undefined,
    // Authors only ever see their own articles.
    authorId: isAdmin ? undefined : profile.id,
    sort,
    dir,
  };
  const hasFilters = Boolean(
    filters.q || filters.slug || filters.status || filters.categoryId,
  );

  const [categories, list] = await Promise.all([
    getBlogCategories(),
    getAdminBlogsPage(page, pageSize, filters),
  ]);

  const totalPages = Math.max(1, Math.ceil(list.total / list.pageSize));

  const hrefWith = (overrides: Record<string, string>) => {
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value && key !== "page") next.set(key, value);
    }
    for (const [key, value] of Object.entries(overrides)) next.set(key, value);
    return `/app/blogs?${next.toString()}`;
  };

  const shown = list.rows.length;

  return (
    <div className="flex flex-col gap-4">
      {/* Breadcrumb and main action */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-lg">
          <span className="material-symbols-outlined text-[20px] text-slate-500">desktop_windows</span>
          <span className="text-slate-400">/</span>
          <span className="font-medium text-slate-500">Blog</span>
          <span className="text-slate-400">/</span>
          <h1 className="font-extrabold">Blog Post</h1>
        </nav>
        <Link
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-white transition-colors hover:bg-primary/85"
          href="/app/blogs/new"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Add Blog Post
        </Link>
      </div>

      <div className="rounded-2xl border border-neutral-soft bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:p-5">
        {/* Filters */}
        <form action="/app/blogs" className="flex flex-wrap items-center gap-2" method="get">
          <input className={`${filterInput} w-36`} defaultValue={params.id ?? ""} name="id" placeholder="ID" type="search" />
          <input className={`${filterInput} w-44`} defaultValue={params.q ?? ""} name="q" placeholder="Title" type="search" />
          <select className={`${filterInput} w-44`} defaultValue={params.category ?? ""} name="category">
            <option value="">Blog Category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select className={`${filterInput} w-36`} defaultValue={filters.status ?? ""} name="status">
            <option value="">Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <select className={`${filterInput} w-44`} defaultValue={sort} name="sort">
              {SORTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <select className={`${filterInput} w-32`} defaultValue={dir} name="dir">
              <option value="desc">Newest first</option>
              <option value="asc">Oldest first</option>
            </select>
            <input name="size" type="hidden" value={pageSize} />
            <button
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-slate-100 px-4 text-sm font-semibold hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700"
              type="submit"
            >
              <span className="material-symbols-outlined text-[18px]">filter_list</span>
              Filter
            </button>
            {hasFilters ? (
              <Link
                aria-label="Clear filters"
                className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800"
                href="/app/blogs"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </Link>
            ) : null}
          </div>
        </form>

        {/* List */}
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-slate-100 text-left text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <th className="rounded-l-lg px-4 py-2.5 font-medium">Title</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Blog Category</th>
                <th className="px-4 py-2.5 font-medium">Blogger</th>
                <th className="px-4 py-2.5 font-medium">ID</th>
                <th className="px-4 py-2.5 text-right font-medium">Age</th>
                <th className="rounded-r-lg px-4 py-2.5 text-right font-medium">
                  {list.total} {list.total === 1 ? "post" : "posts"}
                </th>
              </tr>
            </thead>
            <tbody>
              {list.rows.map((blog) => (
                <tr
                  key={blog.id}
                  className="border-b border-neutral-soft last:border-b-0 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                >
                  <td className="max-w-[360px] px-4 py-3">
                    <Link
                      className="flex items-center gap-2 font-bold hover:text-accent"
                      href={`/app/blogs/${blog.id}/edit`}
                      title={blog.title}
                    >
                      <span className="truncate">{blog.title}</span>
                      {blog.featured ? (
                        <span
                          className="material-symbols-outlined shrink-0 text-[16px] text-amber-500"
                          style={{ fontVariationSettings: '"FILL" 1' }}
                          title="Featured"
                        >
                          star
                        </span>
                      ) : null}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-md px-2.5 py-1 text-xs font-semibold ${
                        blog.status === "published"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {blog.status === "published" ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {blog.category?.name ?? <span className="text-slate-400">Uncategorized</span>}
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {BLOG_AUTHOR}
                  </td>
                  <td className="max-w-[300px] px-4 py-3 text-slate-600 dark:text-slate-400">
                    <span className="block truncate" title={blog.slug}>
                      {blog.slug}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-slate-500" title={blog.created_at}>
                    {age(blog.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      <form action={toggleFeaturedAction}>
                        <input name="blog_id" type="hidden" value={blog.id} />
                        <button
                          aria-label={blog.featured ? "Remove from featured" : "Mark as featured"}
                          className={`grid h-8 w-8 place-items-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 ${
                            blog.featured ? "text-amber-500" : "text-slate-400"
                          }`}
                          title={blog.featured ? "Remove from featured" : "Mark as featured"}
                          type="submit"
                        >
                          <span
                            className="material-symbols-outlined text-[18px]"
                            style={{ fontVariationSettings: `"FILL" ${blog.featured ? 1 : 0}` }}
                          >
                            star
                          </span>
                        </button>
                      </form>
                      <form action={toggleStatusAction}>
                        <input name="blog_id" type="hidden" value={blog.id} />
                        <button
                          className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          type="submit"
                        >
                          {blog.status === "published" ? "Unpublish" : "Publish"}
                        </button>
                      </form>
                      <Link
                        className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        href={`/app/blogs/${blog.id}/edit`}
                      >
                        Edit
                      </Link>
                      <DeleteBlogForm action={deleteBlogAction} blogId={blog.id} blogTitle={blog.title} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {shown === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-accent/10 text-accent">
                <span className="material-symbols-outlined text-[32px]">{hasFilters ? "search_off" : "edit_note"}</span>
              </div>
              <h3 className="text-lg font-extrabold">
                {hasFilters ? "No blog posts match your filters" : "No blog posts yet"}
              </h3>
              <p className="max-w-sm text-sm text-slate-500">
                {hasFilters
                  ? "Try different filters or clear them."
                  : "Add your first blog post and it will appear on the Latest Articles page."}
              </p>
              {!hasFilters ? (
                <Link
                  className="mt-1 inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-5 text-sm font-bold text-white"
                  href="/app/blogs/new"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                  Add Blog Post
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Footer: page size and count */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-lg bg-slate-100 p-0.5 text-sm dark:bg-slate-800">
            {PAGE_SIZES.map((size) => (
              <Link
                key={size}
                aria-current={size === pageSize ? "true" : undefined}
                className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                  size === pageSize
                    ? "bg-white text-primary shadow-sm dark:bg-slate-700 dark:text-white"
                    : "text-slate-500 hover:text-primary dark:hover:text-white"
                }`}
                href={hrefWith({ size: String(size), page: "1" })}
              >
                {size}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span>
              {shown} of {list.total}
            </span>
            {totalPages > 1 ? (
              <div className="flex items-center gap-1.5">
                <Link
                  aria-disabled={page <= 1}
                  className={`rounded-lg px-3 py-1.5 font-semibold ${
                    page <= 1
                      ? "pointer-events-none text-slate-300"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                  href={hrefWith({ page: String(page - 1) })}
                >
                  Previous
                </Link>
                <span>
                  {page} / {totalPages}
                </span>
                <Link
                  aria-disabled={page >= totalPages}
                  className={`rounded-lg px-3 py-1.5 font-semibold ${
                    page >= totalPages
                      ? "pointer-events-none text-slate-300"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                  }`}
                  href={hrefWith({ page: String(page + 1) })}
                >
                  Next
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
