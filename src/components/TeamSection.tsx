import Reveal from "@/components/Reveal";
import SectionTitle from "@/components/SectionTitle";
import { listPublicContent } from "@/lib/content";
import { getDictionary, getLang, localized } from "@/lib/i18n";

/** Team grid for the About page. Renders nothing until members are added in the dashboard. */
export default async function TeamSection() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const members = await listPublicContent("team");
  if (members.length === 0) return null;

  return (
    <section className="w-full bg-white px-4 py-16 dark:bg-background-dark/60 sm:px-8 md:py-24 lg:px-12">
      <Reveal className="mx-auto max-w-(--public-shell-width)">
        <SectionTitle className="mb-10" size="md" title={t.team} />

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-5 xl:grid-cols-6">
          {members.map((member) => {
            const bio = localized(member, "bio", lang);
            return (
              <article
                key={member.id}
                className="group overflow-hidden rounded-lg border border-primary/10 bg-white dark:border-white/10 dark:bg-white/5"
              >
                <div className="relative aspect-[1/1] overflow-hidden bg-[#dfece8] dark:bg-white/10">
                  {member.photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      alt={String(member.name)}
                      className="absolute inset-0 h-full w-full object-cover object-top mix-blend-multiply dark:mix-blend-normal"
                      src={String(member.photo_url)}
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center text-accent/60">
                      <span className="material-symbols-outlined text-6xl">person</span>
                    </div>
                  )}
                </div>
                <div className="border-t-2 border-accent p-3.5">
                  <h3 className="text-sm font-bold leading-snug">{String(member.name)}</h3>
                  <p className="mt-1 text-[11px] font-bold uppercase tracking-wide text-accent">
                    {localized(member, "role", lang)}
                  </p>
                  {bio ? (
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {bio}
                    </p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </Reveal>
    </section>
  );
}
