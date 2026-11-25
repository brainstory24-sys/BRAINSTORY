import Link from "next/link";
import { pick, type Lang } from "@/lib/i18n-shared";
import { isValidHttpUrl } from "@/lib/images";

type DonateFormProps = {
  url: string;
  note: string;
  donateLabel: string;
  externalNotice: string;
  lang?: Lang;
};

const actionClass = "inline-flex min-h-12 w-full items-center justify-center rounded-md bg-accent px-5 text-sm font-bold text-white transition-colors hover:bg-accent/85";

export default function DonateForm({ url, note, donateLabel, externalNotice, lang = "en" }: DonateFormProps) {
  const online = isValidHttpUrl(url);

  return (
    <div className="flex flex-col gap-4">
      {note ? (
        <p className="whitespace-pre-line rounded-md border border-neutral-soft p-4 leading-relaxed text-slate-700 dark:border-slate-700 dark:text-slate-200">
          {note}
        </p>
      ) : null}
      {online ? (
        <>
          <a className={actionClass} href={url} rel="noopener noreferrer" target="_blank">
            {donateLabel}
          </a>
          <p className="text-sm text-slate-600 dark:text-slate-400">{externalNotice}</p>
        </>
      ) : (
        <>
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {pick(lang, "Contact our team for current ways to donate.", "La xiriir kooxdayada si aad u ogaato hababka deeqda loo bixiyo.")}
          </p>
          <Link className={actionClass} href="/contact">
            {pick(lang, "Contact us about donating", "Nala soo xiriir si aad deeq u bixiso")}
          </Link>
        </>
      )}
    </div>
  );
}
