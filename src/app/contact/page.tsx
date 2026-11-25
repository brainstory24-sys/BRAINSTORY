import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SectionTitle from "@/components/SectionTitle";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import Reveal from "@/components/Reveal";
import { getLang, pick } from "@/lib/i18n";
import { getContact, getPublicSiteSettings } from "@/lib/site";
import { parseEmailLines } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Contact Us - BSO | Brain Story Organization Somalia",
};

export const dynamic = "force-dynamic";

const PAD = "px-4 sm:px-8 lg:px-12";

export default async function ContactPage() {
  const lang = await getLang();
  const tr = (en: string, so: string) => pick(lang, en, so);
  const settings = await getPublicSiteSettings();
  const contact = getContact(settings, lang);
  const extraEmails = parseEmailLines(settings.extra_emails).accounts;
  const phoneHref = `tel:+${contact.phone.replace(/[^\d]/g, "")}`;

  const details = [
    { icon: "language", label: tr("Website", "Boggayaga"), value: "www.brainstory.so", href: "https://www.brainstory.so", external: true },
    { icon: "mail", label: tr("Email", "Email"), value: contact.email, href: `mailto:${contact.email}` },
    ...extraEmails.map((account) => ({
      icon: "alternate_email",
      label: account.label || "Email",
      value: account.email,
      href: `mailto:${account.email}`,
    })),
    { icon: "call", label: tr("Phone", "Taleefan"), value: contact.phone, href: phoneHref },
    { icon: "alternate_email", label: tr("Social Media", "Baraha Bulshada"), value: "@brainstory24", href: settings.x_url, external: true },
  ];

  const faqs = [
    {
      q: tr("How do you protect confidentiality?", "Sidee ayaad u ilaalisaan sirta?"),
      a: tr(
        "Confidentiality and informed consent guide our sessions and referrals. Sharing personal experiences is voluntary.",
        "Sir-ilaalinta iyo oggolaanshaha xog-ogaalka ahi waxay hagaan kulamadayada iyo gudbinta adeegyada. Qofku isagaa doorta inuu la wadaago waayo-aragnimadiisa.",
      ),
    },
    {
      q: tr("Where are you based?", "Xaggee ku yaaltaan?"),
      a: tr(
        "Our office is on the 6th floor of Taleh Tower in Mogadishu, Somalia.",
        "Xafiiskayagu wuxuu ku yaal dabaqa 6aad ee Taleh Tower, Muqdisho, Soomaaliya.",
      ),
    },
    {
      q: tr("How can my organization partner with BSO?", "Sidee ayuu ururkaygu ula shaqayn karaa BSO?"),
      a: tr(
        `Use the form above or email ${contact.email} and tell us about your organization and how you would like to collaborate.`,
        `Isticmaal foomka kor ku yaal ama email u dir ${contact.email}, noogana sheeg ururkaaga iyo sida aad jeclaan lahayd inaad iskaashato.`,
      ),
    },
    {
      q: tr("How does BSO support people after a crisis?", "Sidee ayay BSO dadka u taageertaa xaalad adag ka dib?"),
      a: tr(
        "BSO provides psychosocial support after bombings, floods and armed clashes. Its training covers psychological first aid and referral to professional care.",
        "BSO waxay bixisaa taageero nafsi-bulsho qaraxyada, fatahaadaha iyo dagaallada ka dib. Tababarkeedu wuxuu daboolaa gargaarka koowaad ee nafsiga ah iyo gudbinta daryeel xirfadeed.",
      ),
    },
  ];

  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      <PageHero
        aside={
          <div className="rounded-lg bg-white p-7 dark:bg-slate-800 md:p-9">
            <h2 className="text-2xl font-extrabold">{tr("Send us a message", "Fariin noo dir")}</h2>
            <div className="mt-6">
              <ContactForm email={contact.email} lang={lang} />
            </div>
          </div>
        }
        crumb="Contact"
        subtitle={tr(
          "Whether you are looking for support, interested in partnership, or simply want to learn more about our work, we are here to listen and help.",
          "Haddii aad raadinayso taageero, aad xiisaynayso iskaashi, ama aad kaliya rabto inaad wax badan ka ogaato shaqadayada, waxaan diyaar u nahay inaan dhegaysano oo caawino.",
        )}
        title={tr("Contact Our Team", "La Xiriir Kooxdayada")}
      >
        <h2 className="sr-only">{tr("Contact Information", "Macluumaadka Xiriirka")}</h2>
        <ul className="mt-8 max-w-[420px] border-t border-primary/10 dark:border-white/10">
          {details.map((item) => (
            <li
              key={`${item.label}-${item.value}`}
              className="flex items-center gap-4 border-b border-primary/10 py-4 dark:border-white/10"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/10 text-accent">
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
                {item.href ? (
                  <a
                    className="break-all text-sm font-bold transition-colors hover:text-accent"
                    href={item.href}
                    {...(item.external ? { rel: "noopener noreferrer", target: "_blank" } : {})}
                  >
                    {item.value}
                  </a>
                ) : (
                  <p className="text-sm font-bold">{item.value}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </PageHero>

      {/* Map */}
      <section className={`w-full bg-[#f3f6f5] ${PAD} pb-16 dark:bg-background-dark`}>
        <Reveal className="mx-auto max-w-(--public-shell-width)">
          <p className="mb-4 text-xs font-bold uppercase tracking-wider text-accent">{tr("Our Location", "Goobtayada")}</p>
          <div className="relative aspect-[21/9] min-h-[240px] w-full overflow-hidden rounded-lg bg-[#e6f0ed] dark:bg-slate-800">
            <iframe
              className="h-full w-full"
              loading="lazy"
              src={`https://www.google.com/maps?q=${encodeURIComponent(contact.address)}&output=embed`}
              style={{ border: 0 }}
              title="Map"
              allowFullScreen
            />
            <div className="absolute bottom-4 left-4 flex items-center gap-2 rounded-md bg-white px-4 py-2 text-xs font-bold dark:bg-slate-800">
              <span className="material-symbols-outlined text-[16px] text-accent">location_on</span>
              {contact.address}
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section className={`w-full ${PAD} py-16 md:py-20`}>
        <Reveal className="mx-auto grid max-w-(--public-shell-width) gap-10 lg:grid-cols-12">
          <SectionTitle className="lg:col-span-4" size="md" title={tr("Frequently asked questions", "Su'aalaha inta badan la weydiiyo")} />
          <div className="lg:col-span-8">
            {faqs.map((item, index) => (
              <details
                key={item.q}
                className={`group border-b border-neutral-soft py-5 dark:border-slate-700 ${
                  index === 0 ? "border-t" : ""
                }`}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
                  {item.q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent/15 text-accent">
                    <span className="material-symbols-outlined text-[18px] group-open:hidden">add</span>
                    <span className="material-symbols-outlined hidden text-[18px] group-open:block">remove</span>
                  </span>
                </summary>
                <p className="mt-3 max-w-[640px] leading-relaxed text-slate-600 dark:text-slate-300">{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </section>

      {/* Urgent support */}
      <section className={`w-full bg-[#f3f6f5] ${PAD} py-16 dark:bg-background-dark`}>
        <div className="mx-auto flex max-w-(--public-shell-width) flex-col items-start justify-between gap-6 rounded-lg bg-[#f3e9d8] px-8 py-10 dark:bg-white/10 md:flex-row md:items-center md:px-12">
          <div className="max-w-[640px]">
            <h2 className="text-2xl font-extrabold">{tr("Partner with Brain Story", "La shaqee Brain Story")}</h2>
            <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-300">
              {tr(
                "Contact us to discuss funding, technical collaboration or field partnerships in mental health and psychosocial support.",
                "Nala soo xiriir si aan uga wada hadalno maalgelin, iskaashi farsamo ama wada-shaqayn goobta ah oo ku saabsan caafimaadka maskaxda iyo taageerada nafsi-bulsho.",
              )}
            </p>
          </div>
          <Link
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-md bg-primary px-7 text-sm font-bold text-white transition-colors hover:bg-primary/85"
            href="/programs"
          >
            {tr("Explore our programmes", "Eeg barnaamijyadayada")}
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
