import type { ReactNode } from "react";
import SiteImage from "@/components/SiteImage";

type FeaturedPageIntroProps = {
  title: string;
  subtitle: string;
  image: string;
  imageAlt?: string;
  children: ReactNode;
};

export default function FeaturedPageIntro({
  title,
  subtitle,
  image,
  imageAlt = "",
  children,
}: FeaturedPageIntroProps) {
  return (
    <section className="bg-[#f3f6f5] px-4 pb-14 pt-10 dark:bg-background-dark sm:px-8 lg:px-12 lg:pb-20">
      <div className="mx-auto max-w-(--public-shell-width)">
        <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">{subtitle}</p>
        <div className="mt-8 grid overflow-hidden rounded-lg border border-neutral-soft dark:border-slate-700 lg:grid-cols-2">
          <div className="relative aspect-[16/10] w-full min-w-0 self-stretch overflow-hidden bg-slate-200 dark:bg-slate-800 lg:min-h-80">
            <SiteImage alt={imageAlt} className="object-cover" fill sizes="(min-width: 1024px) 55vw, 100vw" src={image} />
          </div>
          <div className="min-w-0 self-center p-5 sm:p-8 lg:p-10 [&_h2]:text-balance [&_h2]:text-3xl [&_h2]:font-extrabold [&_h2]:leading-tight md:[&_h2]:text-4xl">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
