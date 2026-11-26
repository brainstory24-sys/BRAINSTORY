import SiteImage from "@/components/SiteImage";

type PageHeroProps = {
  title: string;
  subtitle: string;
  /** Page name. No longer shown (breadcrumbs were removed) but kept so callers stay valid. */
  crumb?: string;
  /** Photo shown on the right (rounded). Omit it when `aside` is used instead. */
  image?: string;
  /** Small card on the corner of the photo. */
  caption?: { title: string; text: string };
  /** Custom right-hand content, e.g. a form card. */
  aside?: React.ReactNode;
  /** Extra content under the intro text. */
  children?: React.ReactNode;
};

/** Shared top section for inner pages: breadcrumb, title and intro on the left, photo or card on the right. */
export default function PageHero({ title, subtitle, image, caption, aside, children }: PageHeroProps) {
  const hasRight = Boolean(image || aside);

  return (
    <section className="w-full bg-[#f3f6f5] dark:bg-background-dark">
      <div
        className={`mx-auto grid w-full max-w-(--public-shell-width) gap-8 px-4 pb-14 pt-12 sm:px-8 lg:px-12 ${
          image ? "lg:grid-cols-2" : hasRight ? "lg:grid-cols-12" : ""
        } ${aside ? "lg:items-start" : "lg:items-center"}`}
      >
        <div className={image ? "min-w-0 self-center lg:order-2" : hasRight ? "lg:col-span-7" : ""}>
          <h1 className="max-w-[640px] text-4xl font-extrabold leading-[1.08] tracking-tight text-primary dark:text-white md:text-5xl [text-wrap:balance]">
            {title}
          </h1>
          <p className="mt-5 max-w-[520px] leading-relaxed text-slate-600 dark:text-slate-300 md:text-lg">
            {subtitle}
          </p>
          {children}
        </div>

        {image ? (
          <div className="min-w-0 lg:order-1">
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
                <SiteImage alt="" className="object-cover" fill priority sizes="(max-width: 1024px) 100vw, 40vw" src={image} />
              </div>
              {caption ? (
                <div className="absolute bottom-3 left-3 max-w-[260px] rounded-md bg-white p-4 dark:bg-slate-800">
                  <p className="text-sm font-extrabold text-primary dark:text-white">{caption.title}</p>
                  <p className="mt-0.5 text-xs leading-snug text-slate-600 dark:text-slate-300">{caption.text}</p>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
        {aside ? <div className="lg:col-span-5">{aside}</div> : null}
      </div>
    </section>
  );
}
