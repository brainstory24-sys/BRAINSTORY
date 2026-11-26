import SectionTitle from "@/components/SectionTitle";
import SubscribeForm from "@/components/SubscribeForm";
import { getLang, pick } from "@/lib/i18n";

type SubscribeSectionProps = {
  /** Background of the section, so it blends with the page around it. */
  className?: string;
};

export default async function SubscribeSection({ className = "bg-white dark:bg-background-dark/60" }: SubscribeSectionProps) {
  const lang = await getLang();
  return (
    <section className={`w-full px-4 py-16 sm:px-8 md:py-20 lg:px-12 ${className}`} id="subscribe">
      <div className="mx-auto grid max-w-(--public-shell-width) items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <SectionTitle className="lg:col-span-7" size="md" title={pick(lang, "Subscribe to updates about Brain Story work around Somalia", "Iska qor war-cusbooneysiinta shaqada Brain Story ee Soomaaliya oo dhan")}>
          {pick(lang, "Get an email when we publish a new article or update. We do not send anything else.", "Hel email marka aan daabacno maqaal ama war cusub. Wax kale uma dirno.")}
        </SectionTitle>
        <div className="lg:col-span-5">
          <SubscribeForm lang={lang} />
        </div>
      </div>
    </section>
  );
}
