import type { Metadata } from "next";
import NoticePage from "@/components/NoticePage";
import { confirmSubscriptionAction } from "@/app/subscribe/actions";
import { getLang, pick } from "@/lib/i18n";
import { verifyToken } from "@/lib/subscribers";

export const metadata: Metadata = {
  title: "Confirm your subscription | Brain Story Organization",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type ConfirmPageProps = {
  searchParams: Promise<{ id?: string; t?: string }>;
};

export default async function ConfirmSubscriptionPage({ searchParams }: ConfirmPageProps) {
  const { id = "", t = "" } = await searchParams;
  const lang = await getLang();
  const valid = verifyToken("confirm", id, t);
  const tr = (en: string, so: string) => pick(lang, en, so);

  if (!valid) {
    return (
      <NoticePage title={tr("This link is not valid", "Xiriirkan ma shaqeeyo")}>
        <p>
          {tr(
            "The confirmation link is incomplete or has been changed. Please subscribe again from the website.",
            "Xiriirka xaqiijinta waa dhamaystirnayn ama waa la beddelay. Fadlan mar kale iska qor boggayaga.",
          )}
        </p>
      </NoticePage>
    );
  }

  return (
    <NoticePage title={tr("Confirm your subscription", "Xaqiiji is-qoridaada")}>
      <p>
        {tr(
          "Press the button to start receiving updates about Brain Story work around Somalia.",
          "Riix badhanka si aad u bilowdo helitaanka war-cusbooneysiinta shaqada Brain Story ee Soomaaliya oo dhan.",
        )}
      </p>
      <form action={confirmSubscriptionAction} className="mt-6">
        <input name="id" type="hidden" value={id} />
        <input name="t" type="hidden" value={t} />
        <button
          className="h-12 rounded-md bg-accent px-7 font-bold text-white transition-all hover:brightness-105"
          type="submit"
        >
          {tr("Confirm subscription", "Xaqiiji is-qoridda")}
        </button>
      </form>
    </NoticePage>
  );
}
