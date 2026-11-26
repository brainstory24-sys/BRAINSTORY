import type { Metadata } from "next";
import NoticePage from "@/components/NoticePage";
import { unsubscribeAction } from "@/app/subscribe/actions";
import { getLang, pick } from "@/lib/i18n";
import { verifyToken } from "@/lib/subscribers";

export const metadata: Metadata = {
  title: "Unsubscribe | Brain Story Organization",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type UnsubscribePageProps = {
  searchParams: Promise<{ id?: string; t?: string }>;
};

export default async function UnsubscribePage({ searchParams }: UnsubscribePageProps) {
  const { id = "", t = "" } = await searchParams;
  const lang = await getLang();
  const tr = (en: string, so: string) => pick(lang, en, so);

  if (!verifyToken("unsubscribe", id, t)) {
    return (
      <NoticePage title={tr("This link is not valid", "Xiriirkan ma shaqeeyo")}>
        <p>
          {tr(
            "The unsubscribe link is incomplete or has been changed. Please use the link in the latest email we sent you.",
            "Xiriirka iska-qaadista waa dhamaystirnayn ama waa la beddelay. Fadlan isticmaal xiriirka ku jira email-kii ugu dambeeyay ee aan kuu dirnay.",
          )}
        </p>
      </NoticePage>
    );
  }

  return (
    <NoticePage title={tr("Unsubscribe from updates", "Ka jooji war-cusbooneysiinta")}>
      <p>
        {tr(
          "You will stop receiving emails about Brain Story work. You can subscribe again at any time.",
          "Waxaad joojin doontaa helitaanka email-ada ku saabsan shaqada Brain Story. Waad iska qori kartaa mar kasta.",
        )}
      </p>
      <form action={unsubscribeAction} className="mt-6">
        <input name="id" type="hidden" value={id} />
        <input name="t" type="hidden" value={t} />
        <button
          className="h-12 rounded-md bg-primary px-7 font-bold text-white transition-colors hover:bg-primary/85"
          type="submit"
        >
          {tr("Unsubscribe", "Iska jooji")}
        </button>
      </form>
    </NoticePage>
  );
}
