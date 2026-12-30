import Image from "next/image";
import Link from "next/link";
import { getDictionary, getLang, pick } from "@/lib/i18n";
import { isValidHttpUrl } from "@/lib/images";
import { getContact, getPublicSiteSettings } from "@/lib/site";
import { SOCIAL_LINKS, parseEmailLines } from "@/lib/site-config";

const SOCIAL_ICONS = {
  facebook_url: <path fill="currentColor" d="M12 2a10 10 0 0 0-1.56 19.88v-7H7.9V12h2.54V9.8c0-2.5 1.49-3.88 3.77-3.88 1.09 0 2.23.2 2.23.2v2.46h-1.25c-1.24 0-1.63.77-1.63 1.56V12h2.77l-.44 2.88h-2.33v7A10 10 0 0 0 12 2Z" />,
  instagram_url: <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></g>,
  x_url: <path fill="currentColor" d="M17.9 3H21l-6.8 7.8L22.2 21H16l-4.9-6.4L5.5 21H2.4l7.2-8.3L2 3h6.4l4.4 5.8L17.9 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.2 14.5Z" />,
  linkedin_url: <path fill="currentColor" d="M20.5 2h-17A1.5 1.5 0 0 0 2 3.5v17A1.5 1.5 0 0 0 3.5 22h17a1.5 1.5 0 0 0 1.5-1.5v-17A1.5 1.5 0 0 0 20.5 2ZM8 19H5V9.5h3V19ZM6.5 8.3a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-4.6c0-1.1 0-2.5-1.5-2.5s-1.8 1.2-1.8 2.4V19h-3V9.5h2.9v1.3h.1c.5-.9 1.5-1.6 2.9-1.6 3 0 3.4 1.9 3.4 4.4V19Z" />,
  youtube_url: <path fill="currentColor" d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9A28 28 0 0 0 2 12a28 28 0 0 0 .4 4.8 2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22 12a28 28 0 0 0-.4-4.8ZM10 15.2V8.8l5.5 3.2-5.5 3.2Z" />,
  tiktok_url: <path fill="currentColor" d="M16.5 3a5 5 0 0 0 4.3 4.4v3.1a8.4 8.4 0 0 1-4.3-1.3v6.5a5.7 5.7 0 1 1-5.7-5.7c.3 0 .6 0 .9.1v3.2a2.6 2.6 0 1 0 1.7 2.4V3h3.1Z" />,
  website: <g fill="none" stroke="currentColor" strokeWidth="1.7"><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></g>,
};

const SOCIAL_BUTTON = "inline-flex size-11 items-center justify-center rounded-xl bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export default async function Footer() {
  const lang = await getLang();
  const t = getDictionary(lang);
  const settings = await getPublicSiteSettings();
  const contact = getContact(settings, lang);
  const extraEmails = parseEmailLines(settings.extra_emails).accounts;
  const socials = SOCIAL_LINKS.map(({ key, label }) => ({
    key,
    label,
    href: settings[key].trim(),
  })).filter(({ href }) => isValidHttpUrl(href));
  const phoneDigits = contact.phone.replace(/[^\d]/g, "");

  const columns = [
    {
      title: t.about,
      links: [
        { href: "/about", label: t.about },
        { href: "/governance", label: t.governance },
        { href: "/policies", label: t.policies },
        { href: "/impact", label: t.impactTitle },
      ],
    },
    {
      title: t.programs,
      links: [
        { href: "/programs", label: t.programs },
        { href: "/projects", label: t.projects },
        { href: "/advocacy", label: t.advocacyTitle },
        { href: "/articles", label: t.latestArticles },
        { href: "/booklet", label: t.booklet },
        { href: "/report", label: t.report },
      ],
    },
  ];

  return (
    <footer className="w-full bg-primary px-4 py-16 text-white sm:px-8 lg:px-12">
      <div className="mx-auto max-w-(--public-shell-width)">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
          <div className="flex flex-col gap-5">
            <Link href="/" className="flex items-center">
              <div className="relative h-14 w-[180px]">
                <Image
                  src="/brand/footer/logo.png"
                  alt="Brain Story"
                  fill
                  className="object-contain object-left"
                  sizes="180px"
                />
              </div>
            </Link>
            <p className="max-w-[320px] text-sm leading-relaxed text-slate-300">
              {pick(
                lang,
                "Brain Story Organization is a Somali-led organization working at the intersection of mental health and peacebuilding to create a more resilient society.",
                "Brain Story Organization waa urur ay hoggaamiyaan Soomaalidu oo ka shaqeeya isku-xiriirka caafimaadka maskaxda iyo dhismaha nabadda si loo abuuro bulsho adkaysi leh.",
              )}
            </p>
            <nav aria-label={pick(lang, "Social media", "Baraha bulshada")} className="flex flex-wrap gap-2">
                {socials.map((social) => (
                  <a
                    key={social.key}
                    aria-label={social.label}
                    className={SOCIAL_BUTTON}
                    href={social.href}
                    rel="noopener noreferrer"
                    target="_blank"
                    title={social.label}
                  >
                    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">{SOCIAL_ICONS[social.key]}</svg>
                  </a>
                ))}
                <Link aria-label={pick(lang, "Website home", "Bogga hore")} className={SOCIAL_BUTTON} href="/">
                  <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">{SOCIAL_ICONS.website}</svg>
                </Link>
            </nav>
          </div>

          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-4">
              <h4 className="text-sm font-bold">{column.title}</h4>
              <nav className="flex flex-col gap-3 text-sm text-slate-300">
                {column.links.map((link) => (
                  <Link key={link.href} className="transition-colors hover:text-white" href={link.href}>
                    {link.label}
                  </Link>
                ))}
              </nav>
            </div>
          ))}

          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-bold">{t.contactTitle}</h4>
            <div className="flex flex-col gap-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-accent">location_on</span>
                <span>{contact.address}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-accent">mail</span>
                <a className="break-all transition-colors hover:text-white" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </div>
              {extraEmails.map((account) => (
                <div key={account.email} className="flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-[18px] text-accent">alternate_email</span>
                  <a className="break-all transition-colors hover:text-white" href={`mailto:${account.email}`}>
                    {account.label ? `${account.label}: ` : ""}
                    {account.email}
                  </a>
                </div>
              ))}
              <div className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-accent">call</span>
                <a className="transition-colors hover:text-white" href={`tel:+${phoneDigits}`}>
                  {contact.phone}
                </a>
              </div>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Link
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-accent px-5 text-sm font-bold transition-all hover:brightness-110"
                href="/donate"
              >
                <span className="material-symbols-outlined text-[16px]">favorite</span>
                {t.donate}
              </Link>
              <Link
                className="inline-flex h-10 items-center rounded-md border border-white/30 px-5 text-sm font-bold transition-colors hover:bg-white/10"
                href="/contact"
              >
                {t.partner}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Brain Story Organization (BSO). {t.rights}
          </p>
          <nav className="flex gap-5">
            <Link className="transition-colors hover:text-white" href="/privacy">
              {t.privacy}
            </Link>
            <Link className="transition-colors hover:text-white" href="/terms">
              {t.terms}
            </Link>
          </nav>
        </div>
      </div>

      {phoneDigits ? (
        <a
          aria-label={pick(lang, "Chat with us on WhatsApp", "Nagula sheekayso WhatsApp")}
          className="fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-lg bg-[#25d366] text-white transition-transform hover:scale-110"
          href={`https://wa.me/${phoneDigits}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          <svg aria-hidden="true" className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
            <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.2-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.21 4.24-9.45 9.46-9.45 2.52 0 4.9.99 6.68 2.77a9.4 9.4 0 0 1 2.76 6.69c0 5.21-4.25 9.45-9.42 9.45zM20.1 3.9A11.3 11.3 0 0 0 12.05.5C5.8.5.72 5.58.72 11.83c0 2 .52 3.95 1.51 5.67L.6 23.5l6.14-1.61a11.32 11.32 0 0 0 5.3 1.35h.01c6.25 0 11.34-5.08 11.34-11.33 0-3.03-1.18-5.87-3.29-8.01z" />
          </svg>
        </a>
      ) : null}
    </footer>
  );
}
