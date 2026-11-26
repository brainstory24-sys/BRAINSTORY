import Link from "next/link";
import PostCover from "@/components/PostCover";

type RelatedItem = {
  href: string;
  title: string;
  image?: string | null;
  meta?: string;
};

export default function RelatedContent({ title, items }: { title: string; items: RelatedItem[] }) {
  if (items.length === 0) return null;

  return (
    <section aria-labelledby="related-content" className="border-t border-neutral-soft bg-[#f3f6f5] px-4 py-12 sm:px-8 lg:px-12 lg:py-16 dark:border-slate-700 dark:bg-slate-900/40">
      <div className="mx-auto max-w-(--public-shell-width)">
        <h2 id="related-content" className="text-2xl font-extrabold tracking-tight md:text-3xl">{title}</h2>
        <ul className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
          {items.map((item) => (
            <li className="min-w-0 overflow-hidden rounded-lg border border-neutral-soft bg-white dark:border-slate-700 dark:bg-slate-900" key={item.href}>
              <div className="relative aspect-[2/1] bg-slate-100 dark:bg-slate-800">
                <PostCover imageUrl={item.image || null} title="" />
              </div>
              <div className="p-5">
                <h3 className="font-bold leading-snug">
                  <Link className="line-clamp-2 underline-offset-4 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent" href={item.href}>
                    {item.title}
                  </Link>
                </h3>
                {item.meta ? <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{item.meta}</p> : null}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
